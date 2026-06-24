import { prisma, type ReviewStatus } from "@repo/db"

export class PullRequestReviewRepository {
  async create(
    pullRequestId: string,
    review: {
      status: ReviewStatus
      summary: string
    }
  ) {
    return prisma.pullRequestReview.create({
      data: {
        pullRequestId,
        status: review.status,
        summary: review.summary,
      },
    })
  }

  async attachGithubReviewId(reviewId: string, githubReviewId: bigint) {
    return prisma.pullRequestReview.update({
      where: {
        id: reviewId,
      },
      data: {
        githubReviewId,
      },
    })
  }
}
