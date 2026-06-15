import { logger } from "@repo/shared/logger/index"
import type { IngestRepositoryDto } from "@repo/shared/schemas/repository"
import { prisma } from "@repo/db"
import { githubCloneService } from "./github-clone.service.js"
import { repositoryParserService } from "./repository-parser.service.js"
import { chunkingService } from "./chunking/chunking.service.js"
import { repositoryStorageService } from "./storage/repository-storage.service.js"
import { queueModule } from "@/internal-queue/queue.module.js"

class RepositoryIngestionService {
  public static instance: RepositoryIngestionService
  private readonly githubCloneService = githubCloneService
  private readonly repositoryParserService = repositoryParserService
  private readonly chunkingService = chunkingService
  private readonly repositoryStorageService = repositoryStorageService
  private readonly queueModule = queueModule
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
    let repositoryPath: string | null = null
    logger.info({ repository: data }, "Starting repository ingestion")
    try {
      await this.markRunning(data.ingestionId)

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

      const { chunkIds } = await this.repositoryStorageService.save(
        data.repositoryId,
        parsedFiles,
        chunks
      )

      logger.info(
        { repositoryId: data.repositoryId },
        "Repository stored successfully"
      )

      for (let i = 0; i < chunkIds.length; i += this.BATCH_SIZE) {
        await this.queueModule.embeddingProducer.generateEmbeddings({
          repositoryId: data.repositoryId,
          chunkIds: chunkIds.slice(i, i + this.BATCH_SIZE),
          batchNumber: Math.floor(i / this.BATCH_SIZE),
        })
      }

      await this.markSuccess(
        data.ingestionId,
        {
          filesScanned: parsedFiles.length,
          filesParsed: parsedFiles.length,
          chunksCreated: chunks.length,
        },
        startedAt
      )
      logger.info({ repository: data }, "Repository ingestion completed")
    } catch (error) {
      await this.markFailed(data.ingestionId, error, startedAt)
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

  private async markRunning(ingestionId: IngestRepositoryDto["ingestionId"]) {
    await prisma.repositoryIngestion.update({
      where: {
        id: ingestionId,
      },
      data: {
        status: "RUNNING",
        startedAt: new Date(),
        completedAt: null,
        durationMs: null,
        filesScanned: 0,
        filesParsed: 0,
        chunksCreated: 0,
        error: null,
        errorStack: null,
      },
    })
  }

  private async markSuccess(
    ingestionId: IngestRepositoryDto["ingestionId"],
    stats: {
      filesScanned: number
      filesParsed: number
      chunksCreated: number
    },
    startedAt: number
  ) {
    const completedAt = new Date()
    await prisma.repositoryIngestion.update({
      where: {
        id: ingestionId,
      },
      data: {
        status: "SUCCESS",
        completedAt,
        filesScanned: stats.filesScanned,
        filesParsed: stats.filesParsed,
        chunksCreated: stats.chunksCreated,
        durationMs: Date.now() - startedAt,
      },
    })
  }

  private async markFailed(
    ingestionId: IngestRepositoryDto["ingestionId"],
    error: unknown,
    startedAt: number
  ) {
    const completedAt = new Date()
    await prisma.repositoryIngestion.update({
      where: {
        id: ingestionId,
      },
      data: {
        status: "FAILED",
        completedAt,
        durationMs: Date.now() - startedAt,
        error: error instanceof Error ? error.message : "Unknown error",
        errorStack: error instanceof Error ? error.stack : null,
      },
    })
  }
}

export const repositoryIngestionService =
  RepositoryIngestionService.getInstance()
