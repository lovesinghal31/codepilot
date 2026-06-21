import { logger } from "@repo/shared/logger/index"
import type { IngestGithubRepositoryDto } from "@repo/shared/schemas/github-repo"
import { GithubClientFactory } from "../github-client.factory.js"
import { InstallationRepository } from "../repository/installation.repository.js"
import { RepositoryIngestionRepository } from "../repository/repository-ingestion.repository.js"
import { RepositoryRepository } from "../repository/repository.repository.js"
import { githubCloneService } from "../services/github-clonse.service.js"
import { repositoryParserService } from "../../repository/repository-parser.service.js"
import { chunkingService } from "../../repository/chunking/chunking.service.js"
import { repositoryStorageService } from "../../repository/storage/repository-storage.service.js"
import { queueModule } from "@/internal-queue/queue.module.js"
import { Stopwatch } from "@repo/shared/telemetry/stopwatch"
import { telemetryService } from "@repo/shared/telemetry/telemetry.service"
import { TELEMETRY_OPERATIONS } from "@repo/shared/telemetry/telemetry.constants"

export class GithubRepositoryIngestionService {
  private static instance: GithubRepositoryIngestionService
  private readonly githubCloneService = githubCloneService
  private readonly repositoryParserService = repositoryParserService
  private readonly chunkingService = chunkingService
  private readonly repositoryStorageService = repositoryStorageService
  private readonly queueModule = queueModule
  private readonly installationRepository = new InstallationRepository()
  private readonly repositoryIngestionRepository =
    new RepositoryIngestionRepository()
  private readonly repositoryRepository = new RepositoryRepository()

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
      const repositoryResponse = await github.request(
        "GET /repositories/{repository_id}",
        {
          repository_id: dto.githubRepoId,
        }
      )
      const repoData = repositoryResponse.data
      const installation =
        await this.installationRepository.findByInstallationId(
          dto.installationId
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

      await this.repositoryStorageService.save(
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
}

export const githubRepositoryIngestionService =
  GithubRepositoryIngestionService.getInstance()
