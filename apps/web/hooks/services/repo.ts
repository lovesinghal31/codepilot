import { api } from "@/lib/api/index"
import type { ApiResponse } from "@repo/shared/types/ApiResponse"
import { getErrorMessage } from "@/lib/error-handler"
import type {
  DbRepositoryWithIngestion,
  LatestIngestionStatusResponse,
  RepositoryOverviewResponse,
  RepositoryHealthResponse,
} from "@repo/shared/types/domain/repository/repository.types"

export class RepoService {
  private static readonly ENDPOINTS = {
    GET_REPOSITORIES: "/repository",
    GET_REPOSITORY_BY_ID: (repositoryId: string) =>
      `/repository/${repositoryId}`,
    GET_LATEST_INGESTION_STATUS: (repositoryId: string) =>
      `/repository/${repositoryId}/status`,
    GET_REPOSITORY_OVERVIEW: (repositoryId: string) =>
      `/repository/${repositoryId}/overview`,
    GET_REPOSITORY_HEALTH: (repositoryId: string) =>
      `/repository/${repositoryId}/health`,
  } as const

  public static async getRepositories() {
    try {
      const response = await api.get<ApiResponse<DbRepositoryWithIngestion[]>>(
        RepoService.ENDPOINTS.GET_REPOSITORIES
      )
      const repositories = response.data.data
      if (!repositories) {
        throw new Error("Failed to fetch repositories")
      }
      return repositories
    } catch (error) {
      throw new Error(getErrorMessage(error))
    }
  }

  public static async getRepositoryById(repositoryId: string) {
    try {
      const response = await api.get<ApiResponse<DbRepositoryWithIngestion>>(
        RepoService.ENDPOINTS.GET_REPOSITORY_BY_ID(repositoryId)
      )
      const repository = response.data.data
      if (!repository) {
        throw new Error("Failed to fetch repository")
      }
      return repository
    } catch (error) {
      throw new Error(getErrorMessage(error))
    }
  }

  public static async getLatestIngestionStatus(repositoryId: string) {
    try {
      const response = await api.get<
        ApiResponse<LatestIngestionStatusResponse>
      >(RepoService.ENDPOINTS.GET_LATEST_INGESTION_STATUS(repositoryId))
      const status = response.data.data
      if (!status) {
        throw new Error("Failed to fetch ingestion status")
      }
      return status
    } catch (error) {
      throw new Error(getErrorMessage(error))
    }
  }

  public static async getRepositoryOverview(repositoryId: string) {
    try {
      const response = await api.get<ApiResponse<RepositoryOverviewResponse>>(
        RepoService.ENDPOINTS.GET_REPOSITORY_OVERVIEW(repositoryId)
      )
      const overview = response.data.data
      if (!overview) {
        throw new Error("Failed to fetch repository overview")
      }
      return overview
    } catch (error) {
      throw new Error(getErrorMessage(error))
    }
  }

  public static async getRepositoryHealth(repositoryId: string) {
    try {
      const response = await api.get<ApiResponse<RepositoryHealthResponse>>(
        RepoService.ENDPOINTS.GET_REPOSITORY_HEALTH(repositoryId)
      )
      const health = response.data.data
      if (!health) {
        throw new Error("Failed to fetch repository health")
      }
      return health
    } catch (error) {
      throw new Error(getErrorMessage(error))
    }
  }
}
