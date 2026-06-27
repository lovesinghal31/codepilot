import { prisma } from "@repo/db"
import { logger } from "@repo/shared/logger/index"
import { ApiError } from "@repo/shared/types/ApiError"
import type {
  PullRequestWithReviewsResponse,
  PullRequestsByRepositoryIdResponse,
  PullRequestReviewsByPullRequestIdResponse,
  PullRequestReviewByIdResponse,
} from "@repo/shared/types/domain/pull-request/pull-request-response.types"

class PullRequestRepository {
  public async findPullRequestsByRepositoryId(
    repositoryId: string
  ): Promise<PullRequestsByRepositoryIdResponse> {
    const pullRequests = await prisma.pullRequest.findMany({
      where: {
        repositoryId,
      },
      orderBy: {
        githubPrNumber: "desc",
      },
    })
    return pullRequests
  }

  public async findPullRequestByIdWithReviews(
    pullRequestId: string
  ): Promise<PullRequestWithReviewsResponse> {
    const pullRequest = await prisma.pullRequest.findUnique({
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
    if (!pullRequest) {
      logger.error({ pullRequestId }, "Pull request not found")
      throw new ApiError(404, "Pull request not found")
    }
    return pullRequest
  }

  public async findPullRequestReviewsByPullRequestId(
    pullRequestId: string
  ): Promise<PullRequestReviewsByPullRequestIdResponse> {
    const pullRequest = await prisma.pullRequestReview.findMany({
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
    return pullRequest
  }

  public async findPullRequestReviewById(
    pullRequestReviewId: string
  ): Promise<PullRequestReviewByIdResponse> {
    const pullRequestReview = await prisma.pullRequestReview.findUnique({
      where: {
        id: pullRequestReviewId,
      },
    })
    if (!pullRequestReview) {
      logger.error({ pullRequestReviewId }, "Pull request review not found")
      throw new ApiError(404, "Pull request review not found")
    }
    return pullRequestReview
  }
}

export const pullRequestRepository = new PullRequestRepository()
