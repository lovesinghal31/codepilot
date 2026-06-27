import { logger } from "@repo/shared/logger/index"
import { pullRequestRepository } from "./pull-request.repository.js"
import { repositoryRepository } from "./repository.repository.js"
import type {
  PullRequestsByRepositoryIdResponse,
  PullRequestWithReviewsResponse,
  PullRequestReviewsByPullRequestIdResponse,
  PullRequestReviewByIdResponse,
} from "@repo/shared/types/domain/pull-request/pull-request-response.types"
import { ApiError } from "@repo/shared/types/ApiError"

class PullRequestService {
  private readonly pullRequestRepository = pullRequestRepository
  private readonly repositoryRepository = repositoryRepository

  public async getPullRequestsByRepositoryId(
    userId: string,
    repositoryId: string
  ): Promise<PullRequestsByRepositoryIdResponse> {
    const repository =
      await this.repositoryRepository.findRepositoryById(repositoryId)

    if (!repository) {
      logger.error({ repositoryId }, "Repository not found")
      throw new ApiError(404, "Repository not found")
    }
    if (repository.userId !== userId) {
      logger.error(
        { repositoryId, userId },
        "User does not have access to this repository"
      )
      throw new ApiError(403, "User does not have access to this repository")
    }

    const pullRequests =
      await this.pullRequestRepository.findPullRequestsByRepositoryId(
        repositoryId
      )

    return pullRequests
  }

  public async getPullRequestByIdWithReviews(
    userId: string,
    pullRequestId: string
  ): Promise<PullRequestWithReviewsResponse> {
    const pullRequest =
      await this.pullRequestRepository.findPullRequestByIdWithReviews(
        pullRequestId
      )
    if (pullRequest.repository.userId !== userId) {
      logger.error(
        { pullRequestId, userId },
        "User does not have access to this pull request"
      )
      throw new ApiError(403, "User does not have access to this pull request")
    }
    return pullRequest
  }

  public async getPullRequestReviewsByPullRequestId(
    pullRequestId: string
  ): Promise<PullRequestReviewsByPullRequestIdResponse> {
    const pullRequestReviews =
      await this.pullRequestRepository.findPullRequestReviewsByPullRequestId(
        pullRequestId
      )
    return pullRequestReviews
  }

  public async getPullRequestReviewById(
    pullRequestReviewId: string
  ): Promise<PullRequestReviewByIdResponse> {
    const pullRequestReview =
      await this.pullRequestRepository.findPullRequestReviewById(
        pullRequestReviewId
      )
    return pullRequestReview
  }
}

export const pullRequestService = new PullRequestService()
