import { prisma } from "../client.js"

interface UpsertPullRequestPayload {
  githubPrId: bigint
  githubPrNumber: number
  title: string
  description: string | null
  state: string
  authorLogin: string
  sourceBranch: string
  targetBranch: string
  openedAt: Date
  closedAt: Date | null
  mergedAt: Date | null
}

class PullRequestRepository {
  public async upsert(repositoryId: string, payload: UpsertPullRequestPayload) {
    return prisma.pullRequest.upsert({
      where: {
        repositoryId_githubPrNumber: {
          repositoryId,
          githubPrNumber: payload.githubPrNumber,
        },
      },
      create: {
        repositoryId,
        ...payload,
      },
      update: {
        title: payload.title,
        description: payload.description,
        state: payload.state,
        sourceBranch: payload.sourceBranch,
        targetBranch: payload.targetBranch,
        closedAt: payload.closedAt,
        mergedAt: payload.mergedAt,
      },
    })
  }

  public async markClosed(
    pullRequestId: string,
    mergedAt: Date | null,
    closedAt: Date | null
  ) {
    return prisma.pullRequest.update({
      where: {
        id: pullRequestId,
      },
      data: {
        state: "closed",
        mergedAt,
        closedAt,
      },
    })
  }

  public async findByRepositoryId(repositoryId: string) {
    return prisma.pullRequest.findMany({
      where: {
        repositoryId,
      },
      orderBy: {
        githubPrNumber: "desc",
      },
    })
  }

  public async findByRepositoryIdAndGithubPrNumber(
    repositoryId: string,
    githubPrNumber: number
  ) {
    return prisma.pullRequest.findUnique({
      where: {
        repositoryId_githubPrNumber: {
          repositoryId,
          githubPrNumber,
        },
      },
    })
  }

  public async findByIdWithReviews(pullRequestId: string) {
    return prisma.pullRequest.findUnique({
      where: {
        id: pullRequestId,
      },
      include: {
        reviews: {
          orderBy: {
            createdAt: "desc",
          },
          take: 5,
        },
        repository: {
          select: {
            userId: true,
          },
        },
      },
    })
  }
}

export const pullRequestRepository = new PullRequestRepository()
