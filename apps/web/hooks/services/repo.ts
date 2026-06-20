import { api } from "@/lib/api/index"
import type { ApiResponse } from "@repo/shared/types/ApiResponse"
import { getErrorMessage } from "@/lib/error-handler"
import type { GithubRepository } from "@repo/shared/schemas/github"
import type { ConnectRepositoryDto } from "@repo/shared/schemas/dto/repository.validation"
import type {
  DbRepositoryWithIngestion,
  LatestIngestionStatusResponse,
  RepositoryOverviewResponse,
  RepositoryHealthResponse,
} from "@repo/shared/types/domain/repository/repository.types"

interface ConnectRepositoryResponse {
  repositoryId: string
  connected: boolean
  alreadyExists: boolean
}

export class RepoService {
  private static readonly ENDPOINTS = {
    DISCOVER_REPOSITORIES: "/repository/github",
    CONNECT_REPOSITORY: "/repository/connect",
    GET_REPOSITORIES: "/repository",
    GET_REPOSITORY_BY_ID: (repositoryId: string) =>
      `/repository/${repositoryId}`,
    GET_LATEST_INGESTION_STATUS: (repositoryId: string) =>
      `/repository/${repositoryId}/status`,
    INGEST_REPOSITORY: (repositoryId: string) =>
      `/repository/${repositoryId}/ingest`,
    GET_REPOSITORY_OVERVIEW: (repositoryId: string) =>
      `/repository/${repositoryId}/overview`,
    GET_REPOSITORY_HEALTH: (repositoryId: string) =>
      `/repository/${repositoryId}/health`,
  } as const

  public static async discoverRepositories() {
    try {
      const response = await api.get<ApiResponse<GithubRepository[]>>(
        this.ENDPOINTS.DISCOVER_REPOSITORIES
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

  public static async connectRepository(dto: ConnectRepositoryDto) {
    try {
      const response = await api.post<ApiResponse<ConnectRepositoryResponse>>(
        this.ENDPOINTS.CONNECT_REPOSITORY,
        dto
      )
      const result = response.data.data
      if (!result) {
        throw new Error("Failed to connect repository")
      }
      return result
    } catch (error) {
      throw new Error(getErrorMessage(error))
    }
  }

  public static async getRepositories() {
    try {
      const response = await api.get<ApiResponse<DbRepositoryWithIngestion[]>>(
        this.ENDPOINTS.GET_REPOSITORIES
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
        this.ENDPOINTS.GET_REPOSITORY_BY_ID(repositoryId)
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
      >(this.ENDPOINTS.GET_LATEST_INGESTION_STATUS(repositoryId))
      const status = response.data.data
      if (!status) {
        throw new Error("Failed to fetch ingestion status")
      }
      return status
    } catch (error) {
      throw new Error(getErrorMessage(error))
    }
  }

  public static async ingestRepository(repositoryId: string) {
    try {
      const response = await api.post<
        ApiResponse<{
          repositoryId: string
          ingestionId: string
          status: string
        }>
      >(this.ENDPOINTS.INGEST_REPOSITORY(repositoryId))
      const result = response.data.data
      if (!result) {
        throw new Error("Failed to start repository ingestion")
      }
      return result
    } catch (error) {
      throw new Error(getErrorMessage(error))
    }
  }

  public static async getRepositoryOverview(repositoryId: string) {
    try {
      const response = await api.get<ApiResponse<RepositoryOverviewResponse>>(
        this.ENDPOINTS.GET_REPOSITORY_OVERVIEW(repositoryId)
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
        this.ENDPOINTS.GET_REPOSITORY_HEALTH(repositoryId)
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
