import { logger } from "@repo/shared/logger/index"
import type { IngestRepositoryDto } from "@repo/shared/schemas/repository"
import { prisma } from "@repo/db"
import { githubCloneService } from "./github-clone.service.js"
import { repositoryParserService } from "./repository-parser.service.js"
import { chunkingService } from "./chunking/chunking.service.js"
import { repositoryStorageService } from "./storage/repository-storage.service.js"
import { queueModule } from "@/internal-queue/queue.module.js"
import { telemetryService } from "@repo/shared/telemetry/telemetry.service"
import { TELEMETRY_OPERATIONS } from "@repo/shared/telemetry/telemetry.constants"
import { Stopwatch } from "@repo/shared/telemetry/stopwatch"
import { repositoryIngestionRepository } from "@repo/db/repository/repository-ingestion.repository"

class RepositoryIngestionService {
  public static instance: RepositoryIngestionService
  private readonly githubCloneService = githubCloneService
  private readonly repositoryParserService = repositoryParserService
  private readonly chunkingService = chunkingService
  private readonly repositoryStorageService = repositoryStorageService
  private readonly queueModule = queueModule
  private readonly repositoryIngestionRepository = repositoryIngestionRepository
  private readonly BATCH_SIZE = 25

  private constructor() {}

  public static getInstance(): RepositoryIngestionService {
    if (!RepositoryIngestionService.instance) {
      RepositoryIngestionService.instance = new RepositoryIngestionService()
    }
    return RepositoryIngestionService.instance
  }

  public async ingest(data: IngestRepositoryDto) {
    const startedAt = Date.now()
    const timer = new Stopwatch()
    let repositoryPath: string | null = null
    logger.info({ repository: data }, "Starting repository ingestion")
    try {
      await this.repositoryIngestionRepository.markRunning(data.ingestionId)

      repositoryPath = await this.githubCloneService.clone(data.repositoryId)

      const parsedFiles =
        await this.repositoryParserService.parse(repositoryPath)

      logger.info(
        { repositoryId: data.repositoryId, fileCount: parsedFiles.length },
        "Repository parsed successfully"
      )

      const chunks = this.chunkingService.chunk(parsedFiles)

      logger.info(
        {
          repositoryId: data.repositoryId,
          chunks: chunks.length,
        },
        "Repository chunked successfully"
      )

      await this.repositoryStorageService.save(
        data.repositoryId,
        parsedFiles,
        chunks
      )

      logger.info(
        { repositoryId: data.repositoryId },
        "Repository stored successfully"
      )

      await this.queueModule.embeddingProducer.generateEmbeddings({
        repositoryId: data.repositoryId,
      })

      await this.repositoryIngestionRepository.markSuccess(
        data.ingestionId,
        {
          filesScanned: parsedFiles.length,
          filesParsed: parsedFiles.length,
          chunksCreated: chunks.length,
        },
        startedAt
      )
      telemetryService.track({
        operation: TELEMETRY_OPERATIONS.REPOSITORY_INGESTION,
        repositoryId: data.repositoryId,
        durationMs: timer.stop(),
        success: true,
        metadata: {
          filesScanned: parsedFiles.length,
          filesParsed: parsedFiles.length,
          chunksCreated: chunks.length,
        },
      })
      logger.info({ repository: data }, "Repository ingestion completed")
    } catch (error) {
      await this.repositoryIngestionRepository.markFailed(data.ingestionId, error, startedAt)
      telemetryService.track({
        operation: TELEMETRY_OPERATIONS.REPOSITORY_INGESTION,
        repositoryId: data.repositoryId,
        durationMs: timer.stop(),
        success: false,
        metadata: {
          error: error instanceof Error ? error.message : "Unknown error",
        },
      })
      logger.error({ repository: data, error }, "Repository ingestion failed")
      throw error
    } finally {
      if (repositoryPath) {
        logger.debug(
          {
            repositoryId: data.repositoryId,
            repositoryPath,
          },
          "Cleaning up repository"
        )
        await this.githubCloneService.cleanup(repositoryPath)
      }
    }
  }
}

export const repositoryIngestionService =
  RepositoryIngestionService.getInstance()
