import { prisma } from "@repo/db"

export class PullRequestReviewRepository {
  public async create(params: {
    pullRequestId: string
    review: string
    model?: string
  }) {
    return prisma.pullRequestReview.create({
      data: {
        pullRequestId: params.pullRequestId,
        review: params.review,
        model: params.model,
      },
      select: {
        id: true,
        githubReviewId: true,
      },
    })
  }

  public async attachGithubReviewId(reviewId: string, githubReviewId: bigint) {
    return prisma.pullRequestReview.update({
      where: {
        id: reviewId,
      },
      data: {
        githubReviewId,
      },
      select: {
        id: true,
      },
    })
  }

  public async findLatestByPullRequestId(pullRequestId: string) {
    return prisma.pullRequestReview.findFirst({
      where: {
        pullRequestId,
      },
      orderBy: {
        createdAt: "desc",
      },
    })
  }

  public async hasReview(pullRequestId: string): Promise<boolean> {
    const count = await prisma.pullRequestReview.count({
      where: {
        pullRequestId,
      },
    })

    return count > 0
  }
}
