import { prisma } from "../client.js"
import { undefinedToNull } from "../helpers/utils.js"

class RepositoryIngestionRepository {
  public async createRunning(repositoryId: string, branch: string) {
    return prisma.repositoryIngestion.create({
      data: {
        repositoryId,
        branch,
        status: "RUNNING",
        startedAt: new Date(),
      },
    })
  }

  public async markSuccess(
    ingestionId: string,
    stats: {
      filesScanned: number
      filesParsed: number
      chunksCreated: number
    },
    startedAt: number
  ) {
    return prisma.repositoryIngestion.update({
      where: {
        id: ingestionId,
      },

      data: {
        status: "SUCCESS",
        completedAt: new Date(),
        filesScanned: stats.filesScanned,
        filesParsed: stats.filesParsed,
        chunksCreated: stats.chunksCreated,
        durationMs: Date.now() - startedAt,
      },
    })
  }

  public async markFailed(
    ingestionId: string,
    error: unknown,
    startedAt: number
  ) {
    return prisma.repositoryIngestion.update({
      where: {
        id: ingestionId,
      },
      data: {
        status: "FAILED",
        completedAt: new Date(),
        error: error instanceof Error ? error.message : "Unknown error",
        errorStack:
          error instanceof Error ? undefinedToNull(error.stack) : null,
        durationMs: Date.now() - startedAt,
      },
    })
  }

  public async markRunning(ingestionId: string) {
    return prisma.repositoryIngestion.update({
      where: {
        id: ingestionId,
      },
      data: {
        status: "RUNNING",
        startedAt: new Date(),
        completedAt: null,
        durationMs: null,
        filesScanned: 0,
        chunksCreated: 0,
        error: null,
        errorStack: null,
      },
    })
  }
}

export const repositoryIngestionRepository = new RepositoryIngestionRepository()
