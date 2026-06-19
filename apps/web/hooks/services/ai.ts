import { aiApi } from "@/lib/api/index"
import type { ApiResponse } from "@repo/shared/types/ApiResponse"
import { getErrorMessage } from "@/lib/error-handler"
import type { RepositoryChatResponse } from "@repo/shared/types/domain/ai/rag.types"

export class AiService {
  private static readonly ENDPOINTS = {
    ASK_REPOSITORY: (repositoryId: string) =>
      `/ai/repositories/${repositoryId}/ask`,
  } as const

  public static async askRepository(repositoryId: string, message: string) {
    try {
      const response = await aiApi.post<ApiResponse<RepositoryChatResponse>>(
        this.ENDPOINTS.ASK_REPOSITORY(repositoryId),
        { message }
      )
      const result = response.data.data
      if (!result) {
        throw new Error("Failed to get answer from repository")
      }
      return result
    } catch (error) {
      throw new Error(getErrorMessage(error))
    }
  }
}
