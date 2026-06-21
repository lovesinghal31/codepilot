import { prisma, type RepositoryIngestion } from "@repo/db"

export class RepositoryIngestionRepository {
  public async createRunning(
    repositoryId: string,
    branch: string
  ): Promise<RepositoryIngestion> {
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
  ): Promise<void> {
    await prisma.repositoryIngestion.update({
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
  ): Promise<void> {
    await prisma.repositoryIngestion.update({
      where: {
        id: ingestionId,
      },
      data: {
        status: "FAILED",
        completedAt: new Date(),
        error: error instanceof Error ? error.message : "Unknown error",
        errorStack: error instanceof Error ? error.stack : null,
        durationMs: Date.now() - startedAt,
      },
    })
  }
}
