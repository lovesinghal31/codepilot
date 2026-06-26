import { prisma } from "@repo/db"
import { REPOSITORY_ERRORS } from "./repository.constants.js"
import { ApiError } from "@repo/shared/types/ApiError"
import { Cache } from "@repo/shared/lib/cache"
import { cacheKeys } from "@repo/shared/utils/cache-keys"
import {
  DbRepositoryWithIngestion,
  LatestIngestionStatusResponse,
  RepositoryHealthResponse,
  RepositoryOverviewResponse,
} from "@repo/shared/types/domain/repository/repository.types"
import { safeJson } from "@repo/shared/utils/serialize"

class RepositoryService {
  private readonly cache = Cache.getInstance()
  private readonly cacheKeys = cacheKeys

  public async getRepositoryStatus(
    userId: string,
    repositoryId: string
  ): Promise<LatestIngestionStatusResponse> {
    const cacheKey = this.cacheKeys.repositoryStatus(userId, repositoryId)
    const cached = await this.cache.get<LatestIngestionStatusResponse>(cacheKey)
    if (cached) {
      return cached
    }

    const repository = await prisma.repository.findFirst({
      where: {
        id: repositoryId,
        userId,
      },
      include: {
        ingestion: {
          orderBy: {
            createdAt: "desc",
          },
          take: 1,
        },
      },
    })
    if (!repository) {
      throw new ApiError(404, REPOSITORY_ERRORS.REPOSITORY_NOT_FOUND)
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
    return prisma.repository.findMany({
      where: {
        userId,
      },
      include: {
        ingestion: {
          orderBy: {
            createdAt: "desc",
          },
          take: 1,
        },
      },
      orderBy: {
        updatedAt: "desc",
      },
    })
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

    const repository = await prisma.repository.findFirst({
      where: {
        id: repositoryId,
        userId,
      },
      include: {
        ingestion: {
          orderBy: {
            createdAt: "desc",
          },
          take: 5,
        },
      },
    })
    if (!repository) {
      throw new ApiError(404, REPOSITORY_ERRORS.REPOSITORY_NOT_FOUND)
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

    const overview = await prisma.repositoryOverview.findFirst({
      where: {
        repositoryId,
      },
    })
    if (!overview) {
      throw new ApiError(404, REPOSITORY_ERRORS.REPOSITORY_OVERVIEW_NOT_FOUND)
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

    const health = await prisma.repositoryHealth.findFirst({
      where: {
        repositoryId,
      },
    })
    if (!health) {
      throw new ApiError(404, REPOSITORY_ERRORS.REPOSITORY_HEALTH_NOT_FOUND)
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
