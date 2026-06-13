import { api } from "@/lib/api"
import type { ApiResponse } from "@repo/shared/types/ApiResponse"
import { getErrorMessage } from "@/lib/error-handler"
import type { GithubRepository } from "@repo/shared/schemas/github"

export class RepoService {
  private static readonly ENDPOINTS = {
    DISCOVER_REPOSITORIES: "/repository/github",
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
}
