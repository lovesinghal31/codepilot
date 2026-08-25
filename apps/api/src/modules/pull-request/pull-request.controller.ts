import type { NextFunction, Request, Response } from "express"
import { pullRequestService } from "./pull-request.service.js"
import type {
  PullRequestsByRepositoryIdResponse,
  PullRequestWithReviewsResponse,
  PullRequestReviewsByPullRequestIdResponse,
  PullRequestReviewByIdResponse,
} from "@repo/shared/types/domain/pull-request/pull-request-response.types"
import { ApiError } from "@repo/shared/types/ApiError"
import { ApiResponse } from "@repo/shared/types/ApiResponse"
import { StatusCodes } from "http-status-codes"
import { safeJson } from "@repo/shared/utils/serialize"
import {
  repositoryParamsSchema,
  pullRequestParamsSchema,
  pullRequestReviewParamsSchema,
  type RepositoryParamsDto,
  type PullRequestParamsDto,
  type PullRequestReviewParamsDto,
} from "@repo/shared/schemas/dto/pull-request.validation"

class PullRequestController {
  private readonly pullRequestService = pullRequestService

  public getPullRequestsByRepositoryId = async (
    request: Request<RepositoryParamsDto>,
    response: Response<ApiResponse<PullRequestsByRepositoryIdResponse>>,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = request.user?.id
      if (!userId) {
        throw new ApiError(StatusCodes.UNAUTHORIZED, "Unauthorized")
      }
      const { repositoryId } = repositoryParamsSchema.parse(request.params)
      const result =
        await this.pullRequestService.getPullRequestsByRepositoryId(
          userId,
          repositoryId
        )
      response
        .status(StatusCodes.OK)
        .json(
          new ApiResponse<PullRequestsByRepositoryIdResponse>(
            true,
            "Pull requests fetched successfully",
            safeJson(result)
          )
        )
    } catch (error) {
      next(error)
    }
  }

  public getPullRequestByIdWithReviews = async (
    request: Request<PullRequestParamsDto>,
    response: Response<ApiResponse<PullRequestWithReviewsResponse>>,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = request.user?.id
      if (!userId) {
        throw new ApiError(StatusCodes.UNAUTHORIZED, "Unauthorized")
      }
      const { pullRequestId } = pullRequestParamsSchema.parse(request.params)
      const result =
        await this.pullRequestService.getPullRequestByIdWithReviews(
          userId,
          pullRequestId
        )
      response
        .status(StatusCodes.OK)
        .json(
          new ApiResponse<PullRequestWithReviewsResponse>(
            true,
            "Pull request with reviews fetched successfully",
            safeJson(result)
          )
        )
    } catch (error) {
      next(error)
    }
  }

  public getPullRequestReviewsByPullRequestId = async (
    request: Request<PullRequestParamsDto>,
    response: Response<ApiResponse<PullRequestReviewsByPullRequestIdResponse>>,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = request.user?.id
      if (!userId) {
        throw new ApiError(StatusCodes.UNAUTHORIZED, "Unauthorized")
      }
      const { pullRequestId } = pullRequestParamsSchema.parse(request.params)
      const result =
        await this.pullRequestService.getPullRequestReviewsByPullRequestId(
          pullRequestId
        )
      response
        .status(StatusCodes.OK)
        .json(
          new ApiResponse<PullRequestReviewsByPullRequestIdResponse>(
            true,
            "Pull request reviews fetched successfully",
            safeJson(result)
          )
        )
    } catch (error) {
      next(error)
    }
  }

  public getPullRequestReviewById = async (
    request: Request<PullRequestReviewParamsDto>,
    response: Response<ApiResponse<PullRequestReviewByIdResponse>>,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = request.user?.id
      if (!userId) {
        throw new ApiError(StatusCodes.UNAUTHORIZED, "Unauthorized")
      }
      const { pullRequestReviewId } = pullRequestReviewParamsSchema.parse(
        request.params
      )
      const result =
        await this.pullRequestService.getPullRequestReviewById(
          pullRequestReviewId
        )
      response
        .status(StatusCodes.OK)
        .json(
          new ApiResponse<PullRequestReviewByIdResponse>(
            true,
            "Pull request review fetched successfully",
            safeJson(result)
          )
        )
    } catch (error) {
      next(error)
    }
  }
}

export const pullRequestController = new PullRequestController()
