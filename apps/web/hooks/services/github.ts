import { api } from "@/lib/api/index"
import type { ApiResponse } from "@repo/shared/types/ApiResponse"
import { getErrorMessage } from "@/lib/error-handler"
import type { GithubAppVerificationDto } from "@repo/shared/schemas/dto/github-app-verification.dto"
import type { VerifyInstallationResponse } from "@repo/shared/types/domain/github/github.types"

export class GithubService {
  private static readonly ENDPOINTS = {
    VERIFY_APP_INSTALLATION: "/github/installation/verify",
  }

  public static async verifyAppInstallation(dto: GithubAppVerificationDto) {
    try {
      const response = await api.post<ApiResponse<VerifyInstallationResponse>>(
        this.ENDPOINTS.VERIFY_APP_INSTALLATION,
        dto
      )
      const result = response.data.data
      if (!result) {
        throw new Error("Failed to verify GitHub App installation")
      }
      return result
    } catch (error) {
      throw new Error(getErrorMessage(error))
    }
  }
}
