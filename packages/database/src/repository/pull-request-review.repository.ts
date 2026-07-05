import { prisma } from "../client.js"
import { undefinedToNull } from "../helpers/utils.js"

interface CreatePullRequestReviewParams {
  pullRequestId: string
  review: string
  model?: string
}

class PullRequestReviewRepository {
  public async create(params: CreatePullRequestReviewParams) {
    return prisma.pullRequestReview.create({
      data: {
        pullRequestId: params.pullRequestId,
        review: params.review,
        model: undefinedToNull(params.model),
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
        githubReviewId: true,
      },
    })
  }

  public async findById(pullRequestReviewId: string) {
    return prisma.pullRequestReview.findUnique({
      where: {
        id: pullRequestReviewId,
      },
    })
  }

  public async findByPullRequestId(pullRequestId: string) {
    return prisma.pullRequestReview.findMany({
      where: {
        pullRequestId,
      },
      select: {
        id: true,
        createdAt: true,
        generatedAt: true,
        updatedAt: true,
        githubReviewId: true,
        model: true,
        pullRequestId: true,
      },
      orderBy: {
        createdAt: "desc",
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
}

export const pullRequestReviewRepository = new PullRequestReviewRepository()
