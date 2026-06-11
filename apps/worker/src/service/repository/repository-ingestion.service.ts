import { logger } from "@repo/shared/logger/index"
import type { IngestRepositoryDto } from "@repo/shared/schemas/repository"
import { prisma } from "@repo/db"

class RepositoryIngestionService {
  public static instance: RepositoryIngestionService

  private constructor() {}

  public static getInstance(): RepositoryIngestionService {
    if (!RepositoryIngestionService.instance) {
      RepositoryIngestionService.instance = new RepositoryIngestionService()
    }
    return RepositoryIngestionService.instance
  }

  public async ingest(data: IngestRepositoryDto) {
    logger.info({ repository: data }, "Starting repository ingestion")
    try {
      await this.markRunning(data.ingestionId)
      /**
       * clone repo
       * parse repo
       * chunk repo
       * save chunks
       */

      await this.markCompleted(data.ingestionId)
      logger.info({ repository: data }, "Repository ingestion completed")
    } catch (error) {
      await this.markFailed(data.ingestionId, error)
      logger.error({ repository: data, error }, "Repository ingestion failed")
      throw error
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
