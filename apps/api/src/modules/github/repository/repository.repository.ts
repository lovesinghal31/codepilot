import { prisma } from "@repo/db"

export class RepositoryRepository {
  public async findByGithubRepoId(githubRepoId: bigint) {
    return prisma.repository.findFirst({
      where: {
        githubRepoId,
      },
    })
  }

  public async updateLastSyncedAt(repositoryId: string) {
    return prisma.repository.update({
      where: {
        id: repositoryId,
      },
      data: {
        lastSyncedAt: new Date(),
      },
    })
  }

  public async updateStatus(
    repositoryId: string,
    status: "PENDING" | "INGESTING" | "READY" | "FAILED",
    lastError?: string | null
  ) {
    return prisma.repository.update({
      where: {
        id: repositoryId,
      },
      data: {
        status,
        lastError,
      },
    })
  }

  public async markIngested(repositoryId: string) {
    return prisma.repository.update({
      where: {
        id: repositoryId,
      },
      data: {
        status: "READY",
        lastIngestedAt: new Date(),
        lastError: null,
      },
    })
  }

  public async markFailed(repositoryId: string, error: string) {
    return prisma.repository.update({
      where: {
        id: repositoryId,
      },
      data: {
        status: "FAILED",
        lastError: error,
      },
    })
  }
}
