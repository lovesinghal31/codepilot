import type { NextFunction, Request, Response } from "express"
import { repositoryService } from "./repository.service.js"
import {
  repositoryParamsSchema,
  type ConnectRepositoryDto,
  type RepositoryParamsDto,
} from "@repo/shared/schemas/dto/repository.validation"
import { ApiError } from "@repo/shared/types/ApiError"
import { ApiResponse } from "@repo/shared/types/ApiResponse"
import { GithubRepository } from "@repo/shared/schemas/github"
import { safeJson } from "@repo/shared/utils/serialize"
import type {
  DbRepositoryWithIngestion,
  LatestIngestionStatusResponse,
  RepositoryOverviewResponse,
  RepositoryHealthResponse,
} from "@repo/shared/types/domain/repository/repository.types"
import type {
  ConnectRepositoryResponse,
  IngestRepositoryResponse,
} from "@repo/shared/types/domain/repository/repository.types"

export class RepositoryController {
  private readonly repositoryService = repositoryService

  public getGithubRepositories = async (
    request: Request,
    response: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = request.user?.id
      if (!userId) {
        throw new ApiError(401, "Unauthorized")
      }
      const repositories =
        await this.repositoryService.getGithubRepositories(userId)
      response
        .status(200)
        .json(
          new ApiResponse<GithubRepository[]>(
            true,
            "Fetched GitHub repositories successfully",
            repositories
          )
        )
    } catch (error) {
      next(error)
    }
  }

  public connectRepository = async (
    request: Request<
      Record<string, never>,
      ApiResponse<ConnectRepositoryResponse>,
      ConnectRepositoryDto
    >,
    response: Response<ApiResponse<ConnectRepositoryResponse>>,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = request.user?.id
      if (!userId) {
        throw new ApiError(401, "Unauthorized")
      }
      const result = await this.repositoryService.connectRepository(
        userId,
        request.body.githubRepoId
      )
      response
        .status(201)
        .json(
          new ApiResponse<ConnectRepositoryResponse>(
            true,
            result.alreadyExists
              ? "Repository already connected"
              : "Repository connected successfully",
            result
          )
        )
    } catch (error) {
      next(error)
    }
  }

  public ingestRepository = async (
    request: Request<RepositoryParamsDto>,
    response: Response<ApiResponse<IngestRepositoryResponse>>,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = request.user?.id
      if (!userId) {
        throw new ApiError(401, "Unauthorized")
      }
      const { repositoryId } = repositoryParamsSchema.parse(request.params)
      const result = await this.repositoryService.ingestRepository(
        userId,
        repositoryId
      )
      response
        .status(202)
        .json(
          new ApiResponse<IngestRepositoryResponse>(
            true,
            "Repository ingestion started successfully",
            result
          )
        )
    } catch (error) {
      next(error)
    }
  }

  public getRepositoryStatus = async (
    request: Request<RepositoryParamsDto>,
    response: Response<ApiResponse<LatestIngestionStatusResponse>>,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = request.user?.id
      if (!userId) {
        throw new ApiError(401, "Unauthorized")
      }
      const { repositoryId } = repositoryParamsSchema.parse(request.params)
      const result = await this.repositoryService.getRepositoryStatus(
        userId,
        repositoryId
      )
      response
        .status(200)
        .json(
          new ApiResponse<LatestIngestionStatusResponse>(
            true,
            "Repository status fetched successfully",
            result
          )
        )
    } catch (error) {
      next(error)
    }
  }

  public getRepositories = async (
    request: Request,
    response: Response<ApiResponse<DbRepositoryWithIngestion[]>>,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = request.user?.id
      if (!userId) {
        throw new ApiError(401, "Unauthorized")
      }
      const repositories = await this.repositoryService.getRepositories(userId)
      response
        .status(200)
        .json(
          new ApiResponse<DbRepositoryWithIngestion[]>(
            true,
            "Fetched repositories successfully",
            safeJson(repositories)
          )
        )
    } catch (error) {
      next(error)
    }
  }

  public getRepositoryById = async (
    request: Request<RepositoryParamsDto>,
    response: Response<ApiResponse<DbRepositoryWithIngestion>>,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = request.user?.id
      if (!userId) {
        throw new ApiError(401, "Unauthorized")
      }
      const { repositoryId } = repositoryParamsSchema.parse(request.params)
      const repository = await this.repositoryService.getRepositoryById(
        userId,
        repositoryId
      )
      response
        .status(200)
        .json(
          new ApiResponse<DbRepositoryWithIngestion>(
            true,
            "Fetched repository successfully",
            safeJson(repository)
          )
        )
    } catch (error) {
      next(error)
    }
  }

  public getRepositoryOverview = async (
    request: Request<RepositoryParamsDto>,
    response: Response<ApiResponse<RepositoryOverviewResponse>>,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = request.user?.id
      if (!userId) {
        throw new ApiError(401, "Unauthorized")
      }
      const { repositoryId } = repositoryParamsSchema.parse(request.params)
      const overview =
        await this.repositoryService.getRepositoryOverview(repositoryId)
      response
        .status(200)
        .json(
          new ApiResponse<RepositoryOverviewResponse>(
            true,
            "Fetched repository overview successfully",
            safeJson(overview)
          )
        )
    } catch (error) {
      next(error)
    }
  }

  public getRepositoryHealth = async (
    request: Request<RepositoryParamsDto>,
    response: Response<ApiResponse<RepositoryHealthResponse>>,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = request.user?.id
      if (!userId) {
        throw new ApiError(401, "Unauthorized")
      }
      const { repositoryId } = repositoryParamsSchema.parse(request.params)
      const health =
        await this.repositoryService.getRepositoryHealth(repositoryId)
      response
        .status(200)
        .json(
          new ApiResponse<RepositoryHealthResponse>(
            true,
            "Fetched repository health successfully",
            safeJson(health)
          )
        )
    } catch (error) {
      next(error)
    }
  }
}

export const repositoryController = new RepositoryController()
