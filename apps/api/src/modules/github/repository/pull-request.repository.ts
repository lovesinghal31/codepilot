import { prisma } from "@repo/db"

export class PullRequestRepository {
  public async findRepositoryByGithubRepoId(githubRepoId: bigint) {
    return prisma.repository.findFirst({
      where: {
        githubRepoId,
      },
      select: {
        id: true,
      },
    })
  }

  public async upsert(
    repositoryId: string,
    payload: {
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
  ) {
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

  public async findByRepositoryAndNumber(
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
}
