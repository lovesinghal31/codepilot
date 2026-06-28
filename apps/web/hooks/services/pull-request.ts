import { api } from "@/lib/api/index"
import type { ApiResponse } from "@repo/shared/types/ApiResponse"
import { getErrorMessage } from "@/lib/error-handler"
import type {
  PullRequestsByRepositoryIdResponse,
  PullRequestWithReviewsResponse,
  PullRequestReviewsByPullRequestIdResponse,
  PullRequestReviewByIdResponse,
} from "@repo/shared/types/domain/pull-request/pull-request-response.types"

export class PullRequestService {
  private static readonly ENDPOINTS = {
    GET_PULL_REQUESTS_BY_REPOSITORY_ID: (repositoryId: string) =>
      `/pull-request/getbyrepository/${repositoryId}`,
    GET_PULL_REQUEST_BY_ID: (pullRequestId: string) =>
      `/pull-request/getbyid/${pullRequestId}`,
    GET_PULL_REQUEST_REVIEWS_BY_PULL_REQUEST_ID: (pullRequestId: string) =>
      `/pull-request/getreviews/${pullRequestId}`,
    GET_PULL_REQUEST_REVIEW_BY_ID: (pullRequestReviewId: string) =>
      `/pull-request/getreviewbyid/${pullRequestReviewId}`,
  }

  public static async getPullRequestsByRepositoryId(
    repositoryId: string
  ): Promise<PullRequestsByRepositoryIdResponse> {
    try {
      const response = await api.get<
        ApiResponse<PullRequestsByRepositoryIdResponse>
      >(PullRequestService.ENDPOINTS.GET_PULL_REQUESTS_BY_REPOSITORY_ID(repositoryId))
      const pullRequests = response.data.data
      if (!pullRequests) {
        throw new Error("Failed to fetch pull requests")
      }
      return pullRequests
    } catch (error) {
      throw new Error(getErrorMessage(error))
    }
  }

  public static async getPullRequestById(
    pullRequestId: string
  ): Promise<PullRequestWithReviewsResponse> {
    try {
      const response = await api.get<
        ApiResponse<PullRequestWithReviewsResponse>
      >(PullRequestService.ENDPOINTS.GET_PULL_REQUEST_BY_ID(pullRequestId))
      const pullRequest = response.data.data
      if (!pullRequest) {
        throw new Error("Failed to fetch pull request")
      }
      return pullRequest
    } catch (error) {
      throw new Error(getErrorMessage(error))
    }
  }

  public static async getPullRequestReviewsByPullRequestId(
    pullRequestId: string
  ): Promise<PullRequestReviewsByPullRequestIdResponse> {
    try {
      const response = await api.get<
        ApiResponse<PullRequestReviewsByPullRequestIdResponse>
      >(
        PullRequestService.ENDPOINTS.GET_PULL_REQUEST_REVIEWS_BY_PULL_REQUEST_ID(
          pullRequestId
        )
      )
      const pullRequestReviews = response.data.data
      if (!pullRequestReviews) {
        throw new Error("Failed to fetch pull request reviews")
      }
      return pullRequestReviews
    } catch (error) {
      throw new Error(getErrorMessage(error))
    }
  }

  public static async getPullRequestReviewById(
    pullRequestReviewId: string
  ): Promise<PullRequestReviewByIdResponse> {
    try {
      const response = await api.get<
        ApiResponse<PullRequestReviewByIdResponse>
      >(PullRequestService.ENDPOINTS.GET_PULL_REQUEST_REVIEW_BY_ID(pullRequestReviewId))
      const pullRequestReview = response.data.data
      if (!pullRequestReview) {
        throw new Error("Failed to fetch pull request review")
      }
      return pullRequestReview
    } catch (error) {
      throw new Error(getErrorMessage(error))
    }
  }
}
