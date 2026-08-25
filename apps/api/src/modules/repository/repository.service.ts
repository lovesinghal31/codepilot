import { REPOSITORY_ERRORS } from "./repository.constants.js"
import { ApiError } from "@repo/shared/types/ApiError"
import { StatusCodes } from "http-status-codes"
import { Cache } from "@repo/shared/lib/cache"
import { cacheKeys } from "@repo/shared/utils/cache-keys"
import {
  DbRepositoryWithIngestion,
  LatestIngestionStatusResponse,
  RepositoryHealthResponse,
  RepositoryOverviewResponse,
} from "@repo/shared/types/domain/repository/repository.types"
import { safeJson } from "@repo/shared/utils/serialize"
import { repositoryRepository } from "@repo/db/repository/repository.repository"
import { repositoryOverviewRepository } from "@repo/db/repository/repository-overview.repository"
import { repositoryHealthRepository } from "@repo/db/repository/repository-health.repository"

class RepositoryService {
  private readonly cache = Cache.getInstance()
  private readonly cacheKeys = cacheKeys
  private readonly repositoryRepository = repositoryRepository
  private readonly repositoryOverviewRepository = repositoryOverviewRepository
  private readonly repositoryHealthRepository = repositoryHealthRepository

  public async getRepositoryStatus(
    userId: string,
    repositoryId: string
  ): Promise<LatestIngestionStatusResponse> {
    const cacheKey = this.cacheKeys.repositoryStatus(userId, repositoryId)
    const cached = await this.cache.get<LatestIngestionStatusResponse>(cacheKey)
    if (cached) {
      return cached
    }

    const repository =
      await this.repositoryRepository.findByIdAndUserIdWithIngestion(
        repositoryId,
        userId
      )
    if (!repository) {
      throw new ApiError(StatusCodes.NOT_FOUND, REPOSITORY_ERRORS.REPOSITORY_NOT_FOUND)
    }
    const latestIngestion = repository.ingestion[0]
    const response: LatestIngestionStatusResponse = {
      repositoryId: repository.id,
      repositoryStatus: repository.status,
      ingestion: latestIngestion
        ? {
            id: latestIngestion.id,
            status: latestIngestion.status,
            filesScanned: latestIngestion.filesScanned,
            chunksCreated: latestIngestion.chunksCreated,
            durationMs: latestIngestion.durationMs,
            startedAt: latestIngestion.startedAt,
            completedAt: latestIngestion.completedAt,
            error: latestIngestion.error,
          }
        : null,
    }

    await this.cache.set<LatestIngestionStatusResponse>(
      cacheKey,
      safeJson(response),
      60 * 15
    )
    return response
  }

  public async getRepositories(userId: string) {
    return this.repositoryRepository.findByUserIdWithIngestion(userId)
  }

  public async getRepositoryById(
    userId: string,
    repositoryId: string
  ): Promise<DbRepositoryWithIngestion> {
    const cacheKey = this.cacheKeys.repositoryWithIngestion(repositoryId)
    const cached = await this.cache.get<DbRepositoryWithIngestion>(cacheKey)
    if (cached) {
      return cached
    }

    const repository =
      await this.repositoryRepository.findByIdAndUserIdWithIngestions(
        repositoryId,
        userId
      )
    if (!repository) {
      throw new ApiError(StatusCodes.NOT_FOUND, REPOSITORY_ERRORS.REPOSITORY_NOT_FOUND)
    }

    await this.cache.set<DbRepositoryWithIngestion>(
      cacheKey,
      safeJson(repository),
      60 * 15
    )
    return repository
  }

  public async getRepositoryOverview(
    repositoryId: string
  ): Promise<RepositoryOverviewResponse> {
    const cacheKey = this.cacheKeys.repositoryOverview(repositoryId)
    const cached = await this.cache.get<RepositoryOverviewResponse>(cacheKey)
    if (cached) {
      return cached
    }

    const overview =
      await this.repositoryOverviewRepository.findByRepositoryId(repositoryId)
    if (!overview) {
      throw new ApiError(StatusCodes.NOT_FOUND, REPOSITORY_ERRORS.REPOSITORY_OVERVIEW_NOT_FOUND)
    }

    await this.cache.set<RepositoryOverviewResponse>(
      cacheKey,
      safeJson(overview),
      60 * 15
    )
    return overview
  }

  public async getRepositoryHealth(
    repositoryId: string
  ): Promise<RepositoryHealthResponse> {
    const cacheKey = this.cacheKeys.repositoryHealth(repositoryId)
    const cached = await this.cache.get<RepositoryHealthResponse>(cacheKey)
    if (cached) {
      return cached
    }

    const health =
      await this.repositoryHealthRepository.findByRepositoryId(repositoryId)
    if (!health) {
      throw new ApiError(StatusCodes.NOT_FOUND, REPOSITORY_ERRORS.REPOSITORY_HEALTH_NOT_FOUND)
    }

    await this.cache.set<RepositoryHealthResponse>(
      cacheKey,
      safeJson(health),
      60 * 15
    )
    return health
  }
}

export const repositoryService = new RepositoryService()
