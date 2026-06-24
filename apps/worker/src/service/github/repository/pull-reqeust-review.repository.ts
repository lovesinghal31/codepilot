import { prisma, type ReviewStatus } from "@repo/db"
import { PullRequestReviewResult } from "@repo/shared/types/domain/github/github-pr.types"

export class PullRequestReviewRepository {
  public async create(pullRequestId: string, review: PullRequestReviewResult) {
    return prisma.pullRequestReview.create({
      data: {
        pullRequestId,
        status: review.status,
        score: review.score,
        summary: review.summary,
        issues: review.issues,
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
    })
  }
}
