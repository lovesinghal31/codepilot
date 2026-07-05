import { logger } from "@repo/shared/logger/index"
import type {
  IngestGithubRepositoryDto,
  IncrementalIngestGithubRepositoryDto,
} from "@repo/shared/schemas/github-repo"
import { GithubClientFactory } from "../github-client.factory.js"
import { githubInstallationRepository } from "@repo/db/repository/github-installation.repository"
import { repositoryIngestionRepository } from "@repo/db/repository/repository-ingestion.repository"
import { repositoryRepository } from "@repo/db/repository/repository.repository"
import { githubCloneService } from "../services/github-clonse.service.js"
import { repositoryParserService } from "../../repository/repository-parser.service.js"
import { chunkingService } from "../../repository/chunking/chunking.service.js"
import { repositoryStorageService } from "../services/repository-storage.service.js"
import { queueModule } from "@/internal-queue/queue.module.js"
import { Stopwatch } from "@repo/shared/telemetry/stopwatch"
import { telemetryService } from "@repo/shared/telemetry/telemetry.service"
import { TELEMETRY_OPERATIONS } from "@repo/shared/telemetry/telemetry.constants"
import { ParsedFile } from "@repo/shared/types/domain/repository/file.types"
import { ParsedChunk } from "@repo/shared/types/domain/repository/chunk.types"

export class GithubRepositoryIngestionService {
  private static instance: GithubRepositoryIngestionService
  private readonly githubCloneService = githubCloneService
  private readonly repositoryParserService = repositoryParserService
  private readonly chunkingService = chunkingService
  private readonly repositoryStorageService = repositoryStorageService
  private readonly queueModule = queueModule
  private readonly githubInstallationRepository = githubInstallationRepository
  private readonly repositoryIngestionRepository = repositoryIngestionRepository
  private readonly repositoryRepository = repositoryRepository

  private constructor() {}

  public static getInstance() {
    if (!this.instance) {
      this.instance = new GithubRepositoryIngestionService()
    }

    return this.instance
  }

  public async ingest(dto: IngestGithubRepositoryDto): Promise<void> {
    const startedAt = Date.now()
    const timer = new Stopwatch()
    let repositoryPath: string | null = null

    let ingestionId: string | null = null

    try {
      const github = await GithubClientFactory.create(dto.installationId)
      const repositoryResponse = await github.rest.repos.get({
        owner: dto.owner,
        repo: dto.name,
      })
      const repoData = repositoryResponse.data
      const installation =
        await this.githubInstallationRepository.findByGithubInstallationId(
          BigInt(dto.installationId)
        )
      if (!installation) {
        throw new Error("Installation not found")
      }
      const repository = await this.repositoryRepository.upsertGithubRepository(
        {
          githubRepoId: BigInt(dto.githubRepoId),
          userId: installation.installedByUserId,
          githubInstallationId: installation.id,
          name: repoData.name,
          fullName: repoData.full_name,
          owner: repoData.owner.login,
          description: repoData.description,
          url: repoData.html_url,
          cloneUrl: repoData.clone_url,
          defaultBranch: repoData.default_branch,
          isPrivate: repoData.private,
        }
      )
      const ingestion = await this.repositoryIngestionRepository.createRunning(
        repository.id,
        repository.defaultBranch
      )

      ingestionId = ingestion.id
      repositoryPath = await this.githubCloneService.cloneGithubAppRepository({
        installationId: dto.installationId,
        repository: repository.name,
        owner: repository.owner,
        defaultBranch: repository.defaultBranch,
      })

      const parsedFiles =
        await this.repositoryParserService.parse(repositoryPath)

      const chunks = this.chunkingService.chunk(parsedFiles)

      logger.info(
        {
          repositoryId: repository.id,
          chunks: chunks.length,
        },
        "Repository chunked successfully"
      )

      const chunkIds = await this.repositoryStorageService.saveFull(
        repository.id,
        parsedFiles,
        chunks
      )

      await this.queueModule.embeddingProducer.generateEmbeddings({
        repositoryId: repository.id,
      })

      await this.repositoryIngestionRepository.markSuccess(
        ingestionId,
        {
          filesScanned: parsedFiles.length,
          filesParsed: parsedFiles.length,
          chunksCreated: chunks.length,
        },
        startedAt
      )

      telemetryService.track({
        operation: TELEMETRY_OPERATIONS.REPOSITORY_INGESTION,
        repositoryId: repository.id,
        durationMs: timer.stop(),
        success: true,
        metadata: {
          filesScanned: parsedFiles.length,
          filesParsed: parsedFiles.length,
          chunksCreated: chunks.length,
          chunksSaved: chunkIds.length,
        },
      })

      logger.info(
        {
          repositoryId: repository.id,
        },
        "Repository ingestion completed"
      )
    } catch (error) {
      if (ingestionId) {
        await this.repositoryIngestionRepository.markFailed(
          ingestionId,
          error,
          startedAt
        )
        telemetryService.track({
          operation: TELEMETRY_OPERATIONS.REPOSITORY_INGESTION,
          repositoryId: ingestionId,
          durationMs: timer.stop(),
          success: false,
          metadata: {
            error: error instanceof Error ? error.message : "Unknown error",
          },
        })
        logger.error({ ingestionId, error }, "Repository ingestion failed")
      }
      throw error
    } finally {
      if (repositoryPath) {
        await this.githubCloneService.cleanup(repositoryPath)
      }
    }
  }

  public async incrementalIngest(
    dto: IncrementalIngestGithubRepositoryDto
  ): Promise<void> {
    const startedAt = Date.now()
    const timer = new Stopwatch()

    let repositoryPath: string | null = null
    let ingestionId: string | null = null

    try {
      const repository = await this.repositoryRepository.findByGithubRepoId(
        BigInt(dto.githubRepoId)
      )
      if (!repository) {
        logger.info(
          {
            githubRepoId: dto.githubRepoId,
          },
          "Repository not found for incremental ingestion"
        )
        throw new Error(`Repository ${dto.githubRepoId} not found`)
      }
      const ingestion = await this.repositoryIngestionRepository.createRunning(
        repository.id,
        repository.defaultBranch
      )
      ingestionId = ingestion.id
      repositoryPath = await this.githubCloneService.cloneGithubAppRepository({
        installationId: dto.installationId,
        repository: dto.name,
        owner: dto.owner,
        defaultBranch: repository.defaultBranch,
      })
      if (dto.removedFilePaths.length > 0) {
        await this.repositoryStorageService.deleteFiles(
          repository.id,
          dto.removedFilePaths
        )
      }
      if (dto.modifiedFilePaths.length > 0) {
        await this.repositoryStorageService.deleteFiles(
          repository.id,
          dto.modifiedFilePaths
        )
      }
      const filesToProcess = [...dto.addedFilePaths, ...dto.modifiedFilePaths]
      let parsedFiles: ParsedFile[] = []
      let chunks: ParsedChunk[] = []
      let chunkIds: string[] = []

      if (filesToProcess.length > 0) {
        parsedFiles = await this.repositoryParserService.parseFiles(
          repositoryPath,
          filesToProcess
        )
        chunks = this.chunkingService.chunk(parsedFiles)
        chunkIds = await this.repositoryStorageService.saveIncremental(
          repository.id,
          parsedFiles,
          chunks
        )
        if (chunkIds.length > 0) {
          await this.queueModule.embeddingProducer.generateChunksEmbeddings({
            repositoryId: repository.id,
            chunkIds,
            afterCommitSha: dto.afterCommitSha,
          })
        }
      }
      await this.repositoryRepository.refreshRepositoryStats(repository.id)
      await this.repositoryIngestionRepository.markSuccess(
        ingestionId,
        {
          filesScanned: filesToProcess.length,
          filesParsed: parsedFiles.length,
          chunksCreated: chunks.length,
        },
        startedAt
      )
      telemetryService.track({
        operation: TELEMETRY_OPERATIONS.REPOSITORY_INCREMENTAL_INGESTION,
        repositoryId: repository.id,
        durationMs: timer.stop(),
        success: true,
        metadata: {
          beforeSha: dto.beforeCommitSha,
          afterSha: dto.afterCommitSha,
          addedFiles: dto.addedFilePaths.length,
          modifiedFiles: dto.modifiedFilePaths.length,
          removedFiles: dto.removedFilePaths.length,
          filesParsed: parsedFiles.length,
          chunksCreated: chunks.length,
          chunksSaved: chunkIds.length,
        },
      })
      logger.info(
        {
          repositoryId: repository.id,
          beforeSha: dto.beforeCommitSha,
          afterSha: dto.afterCommitSha,
          added: dto.addedFilePaths.length,
          modified: dto.modifiedFilePaths.length,
          removed: dto.removedFilePaths.length,
          chunksCreated: chunks.length,
        },
        "Incremental repository ingestion completed"
      )
    } catch (error) {
      if (ingestionId) {
        await this.repositoryIngestionRepository.markFailed(
          ingestionId,
          error,
          startedAt
        )
      }
      telemetryService.track({
        operation: TELEMETRY_OPERATIONS.REPOSITORY_INCREMENTAL_INGESTION,
        repositoryId: dto.githubRepoId.toString(),
        durationMs: timer.stop(),
        success: false,
        metadata: {
          error: error instanceof Error ? error.message : "Unknown error",
        },
      })
      logger.error(
        {
          githubRepoId: dto.githubRepoId,
          beforeSha: dto.beforeCommitSha,
          afterSha: dto.afterCommitSha,
          error,
        },
        "Incremental repository ingestion failed"
      )
      throw error
    } finally {
      if (repositoryPath) {
        await this.githubCloneService.cleanup(repositoryPath)
      }
    }
  }
}

export const githubRepositoryIngestionService =
  GithubRepositoryIngestionService.getInstance()
