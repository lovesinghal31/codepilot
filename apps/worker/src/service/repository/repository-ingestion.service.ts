import { logger } from "@repo/shared/logger/index"
import type { IngestRepositoryDto } from "@repo/shared/schemas/repository"
import { prisma } from "@repo/db"
import { githubCloneService } from "./github-clone.service.js"
import { repositoryParserService } from "./repository-parser.service.js"
import { chunkingService } from "./chunking/chunking.service.js"

class RepositoryIngestionService {
  public static instance: RepositoryIngestionService
  private readonly githubCloneService = githubCloneService
  private readonly repositoryParserService = repositoryParserService
  private readonly chunkingService = chunkingService

  private constructor() {}

  public static getInstance(): RepositoryIngestionService {
    if (!RepositoryIngestionService.instance) {
      RepositoryIngestionService.instance = new RepositoryIngestionService()
    }
    return RepositoryIngestionService.instance
  }

  public async ingest(data: IngestRepositoryDto) {
    let repositoryPath: string | null = null
    logger.info({ repository: data }, "Starting repository ingestion")
    try {
      await this.markRunning(data.ingestionId)

      repositoryPath = await this.githubCloneService.clone(data.repositoryId)
      logger.info(
        {
          repositoryId: data.repositoryId,
          repositoryPath,
        },
        "Repository cloned successfully"
      )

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

      /**
       * save chunks
       */

      await this.markCompleted(data.ingestionId)
      logger.info({ repository: data }, "Repository ingestion completed")
    } catch (error) {
      await this.markFailed(data.ingestionId, error)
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
      },
    })
  }

  private async markCompleted(ingestionId: IngestRepositoryDto["ingestionId"]) {
    await prisma.repositoryIngestion.update({
      where: {
        id: ingestionId,
      },
      data: {
        status: "SUCCESS",
        completedAt: new Date(),
      },
    })
  }

  private async markFailed(
    ingestionId: IngestRepositoryDto["ingestionId"],
    error: unknown
  ) {
    await prisma.repositoryIngestion.update({
      where: {
        id: ingestionId,
      },
      data: {
        status: "FAILED",
        completedAt: new Date(),
        error: error instanceof Error ? error.message : "Unknown error",
        errorStack: error instanceof Error ? error.stack : null,
      },
    })
  }
}

export const repositoryIngestionService =
  RepositoryIngestionService.getInstance()
