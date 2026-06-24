import { GithubAppVerificationDto } from "@repo/shared/schemas/dto/github-app-verification.dto"
import { AccountRepository } from "@/modules/user/account.repository.js"
import { ApiError } from "@repo/shared/types/ApiError"
import { GithubInstallationRepository } from "../repository/github-installation.repository.js"
import { VerifyInstallationResponse } from "@repo/shared/types/domain/github/github.types"
import { logger } from "@repo/shared/logger/index"

export class GithubInstallationVerificationService {
  private readonly accountRepository: AccountRepository
  private readonly githubInstallationRepository: GithubInstallationRepository
  constructor() {
    this.accountRepository = new AccountRepository()
    this.githubInstallationRepository = new GithubInstallationRepository()
  }

  async verifyGithubAppInstallation(
    userId: string,
    dto: GithubAppVerificationDto
  ): Promise<VerifyInstallationResponse> {
    try {
      const githubAccount =
        await this.accountRepository.findGithubAccountByUserId(userId)
      if (!githubAccount) {
        throw new ApiError(404, "Github account not found for the user.")
      }

      const installation =
        await this.githubInstallationRepository.findByInstallationId(
          BigInt(dto.installationId)
        )
      if (!installation) {
        throw new ApiError(404, "Github app installation not found.")
      }

      const verified =
        githubAccount.providerAccountId === installation.accountId?.toString()

      if (!verified) {
        return {
          verified: false,
          installationId: dto.installationId,
          accountLogin: installation.accountLogin,
          accountType: installation.accountType,
        }
      }
      return {
        verified: true,
        installationId: dto.installationId,
      }
    } catch (error) {
      logger.error(
        {
          error,
          userId,
          installationId: dto.installationId,
        },
        "Error verifying Github app installation"
      )
      throw error
    }
  }
}
