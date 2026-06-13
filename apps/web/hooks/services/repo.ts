import { api } from "@/lib/api"
import type { ApiResponse } from "@repo/shared/types/ApiResponse"
import { getErrorMessage } from "@/lib/error-handler"
import type { GithubRepository } from "@repo/shared/schemas/github"
import type { ConnectRepositoryDto } from "@repo/shared/schemas/dto/connect-repository.dto"
import type { ConnectRepositoryResponse } from "./repo.types"

export class RepoService {
  private static readonly ENDPOINTS = {
    DISCOVER_REPOSITORIES: "/repository/github",
    CONNECT_REPOSITORY: "/repository/connect",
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
}
