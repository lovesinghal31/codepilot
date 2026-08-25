import { logger } from "@repo/shared/logger/index"
import { pullRequestRepository } from "@repo/db/repository/pull-request.repository"
import { pullRequestReviewRepository } from "@repo/db/repository/pull-request-review.repository"
import { repositoryRepository } from "@repo/db/repository/repository.repository"
import type {
  PullRequestsByRepositoryIdResponse,
  PullRequestWithReviewsResponse,
  PullRequestReviewsByPullRequestIdResponse,
  PullRequestReviewByIdResponse,
} from "@repo/shared/types/domain/pull-request/pull-request-response.types"
import { ApiError } from "@repo/shared/types/ApiError"
import { StatusCodes } from "http-status-codes"

class PullRequestService {
  private readonly pullRequestRepository = pullRequestRepository
  private readonly pullRequestReviewRepository = pullRequestReviewRepository
  private readonly repositoryRepository = repositoryRepository

  public async getPullRequestsByRepositoryId(
    userId: string,
    repositoryId: string
  ): Promise<PullRequestsByRepositoryIdResponse> {
    const repository = await this.repositoryRepository.findById(repositoryId)

    if (!repository) {
      logger.error({ repositoryId }, "Repository not found")
      throw new ApiError(StatusCodes.NOT_FOUND, "Repository not found")
    }
    if (repository.userId !== userId) {
      logger.error(
        { repositoryId, userId },
        "User does not have access to this repository"
      )
      throw new ApiError(StatusCodes.FORBIDDEN, "User does not have access to this repository")
    }

    const pullRequests =
      await this.pullRequestRepository.findByRepositoryId(repositoryId)

    return pullRequests
  }

  public async getPullRequestByIdWithReviews(
    userId: string,
    pullRequestId: string
  ): Promise<PullRequestWithReviewsResponse> {
    const pullRequest =
      await this.pullRequestRepository.findByIdWithReviews(pullRequestId)

    if (!pullRequest) {
      logger.error({ pullRequestId }, "Pull request not found")
      throw new ApiError(StatusCodes.NOT_FOUND, "Pull request not found")
    }
    if (pullRequest.repository.userId !== userId) {
      logger.error(
        { pullRequestId, userId },
        "User does not have access to this pull request"
      )
      throw new ApiError(StatusCodes.FORBIDDEN, "User does not have access to this pull request")
    }

    return pullRequest
  }

  public async getPullRequestReviewsByPullRequestId(
    pullRequestId: string
  ): Promise<PullRequestReviewsByPullRequestIdResponse> {
    const pullRequestReviews =
      await this.pullRequestReviewRepository.findByPullRequestId(pullRequestId)
    return pullRequestReviews
  }

  public async getPullRequestReviewById(
    pullRequestReviewId: string
  ): Promise<PullRequestReviewByIdResponse> {
    const pullRequestReview =
      await this.pullRequestReviewRepository.findById(pullRequestReviewId)

    if (!pullRequestReview) {
      logger.error({ pullRequestReviewId }, "Pull request review not found")
      throw new ApiError(StatusCodes.NOT_FOUND, "Pull request review not found")
    }

    return pullRequestReview
  }
}

export const pullRequestService = new PullRequestService()
