import { aiApi } from "@/lib/api/index"
import type { ApiResponse } from "@repo/shared/types/ApiResponse"
import { getErrorMessage } from "@/lib/error-handler"
import { SemanticSearchResponse } from "@repo/shared/types/domain/ai/semantic-search"

export class SearchService {
  private static readonly ENDPOINTS = {
    SEMANTIC_SEARCH: (repositoryId: string) =>
      `/semantic-search/repositories/${repositoryId}/search`,
  } as const

  public static async semanticSearch(repositoryId: string, query: string) {
    try {
      const response = await aiApi.post<ApiResponse<SemanticSearchResponse>>(
        SearchService.ENDPOINTS.SEMANTIC_SEARCH(repositoryId),
        { query }
      )
      const result = response.data.data
      if (!result) {
        throw new Error("No data received from semantic search API")
      }
      return result
    } catch (error) {
      throw new Error(getErrorMessage(error))
    }
  }
}
