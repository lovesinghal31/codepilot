import { prisma } from "../client.js"
import {
  RepositoryProvider,
  RepositoryVisibility,
  RepositoryStatus,
} from "../generated/prisma/enums.js"
import { undefinedToNull } from "../helpers/utils.js"

interface UpsertGithubRepositoryInput {
  githubRepoId: bigint
  userId: string
  githubInstallationId: string
  name: string
  fullName: string
  owner: string
  description: string | null
  url: string
  cloneUrl: string
  defaultBranch: string
  isPrivate: boolean
}

class RepositoryRepository {
  public async findByIdAndUserIdWithIngestion(
    repositoryId: string,
    userId: string
  ) {
    return prisma.repository.findFirst({
      where: {
        id: repositoryId,
        userId,
      },
      include: {
        ingestion: {
          orderBy: {
            createdAt: "desc",
          },
          take: 1,
        },
      },
    })
  }

  public async findByUserIdWithIngestion(userId: string) {
    return prisma.repository.findMany({
      where: {
        userId,
      },
      include: {
        ingestion: {
          orderBy: {
            createdAt: "desc",
          },
          take: 1,
        },
      },
      orderBy: {
        updatedAt: "desc",
      },
    })
  }

  public async findByIdAndUserIdWithIngestions(
    repositoryId: string,
    userId: string
  ) {
    return prisma.repository.findFirst({
      where: {
        id: repositoryId,
        userId,
      },
      include: {
        ingestion: {
          orderBy: {
            createdAt: "desc",
          },
          take: 5,
        },
      },
    })
  }

  public async findByGithubRepoId(githubRepoId: bigint) {
    return prisma.repository.findUnique({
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
    status: RepositoryStatus,
    lastError?: string | null
  ) {
    return prisma.repository.update({
      where: {
        id: repositoryId,
      },
      data: {
        status,
        lastError: undefinedToNull(lastError),
      },
    })
  }

  public async markIngested(repositoryId: string) {
    return prisma.repository.update({
      where: {
        id: repositoryId,
      },
      data: {
        status: RepositoryStatus.READY,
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
        status: RepositoryStatus.FAILED,
        lastError: error,
      },
    })
  }

  public async deleteRepositories(githubRepoIds: bigint[]) {
    return prisma.repository.deleteMany({
      where: {
        githubRepoId: {
          in: githubRepoIds,
        },
      },
    })
  }

  public async findById(repositoryId: string) {
    return prisma.repository.findUnique({
      where: {
        id: repositoryId,
      },
    })
  }

  public async upsertGithubRepository(input: UpsertGithubRepositoryInput) {
    return prisma.repository.upsert({
      where: {
        githubRepoId: input.githubRepoId,
      },

      update: {
        name: input.name,
        fullName: input.fullName,
        description: input.description,
        url: input.url,
        cloneUrl: input.cloneUrl,
        defaultBranch: input.defaultBranch,
        lastSyncedAt: new Date(),
      },

      create: {
        githubRepoId: input.githubRepoId,
        userId: input.userId,
        githubInstallationId: input.githubInstallationId,
        provider: RepositoryProvider.GITHUB,
        name: input.name,
        fullName: input.fullName,
        owner: input.owner,
        description: input.description,
        url: input.url,
        cloneUrl: input.cloneUrl,
        defaultBranch: input.defaultBranch,
        visibility: input.isPrivate
          ? RepositoryVisibility.PRIVATE
          : RepositoryVisibility.PUBLIC,
        isPrivate: input.isPrivate,
      },
    })
  }

  public async refreshRepositoryStats(repositoryId: string) {
    const [totalFiles, totalChunks] = await prisma.$transaction([
      prisma.repositoryFile.count({
        where: {
          repositoryId,
        },
      }),
      prisma.codeChunk.count({
        where: {
          repositoryId,
        },
      }),
    ])
    await prisma.repository.update({
      where: {
        id: repositoryId,
      },
      data: {
        totalFiles,
        totalChunks,
        lastIngestedAt: new Date(),
      },
    })
  }
}

export const repositoryRepository = new RepositoryRepository()
