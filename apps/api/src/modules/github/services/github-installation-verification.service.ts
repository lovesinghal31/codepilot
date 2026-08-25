import { GithubAppVerificationDto } from "@repo/shared/schemas/dto/github-app-verification.dto"
import { accountRepository } from "@repo/db/repository/account.repository"
import { ApiError } from "@repo/shared/types/ApiError"
import { StatusCodes } from "http-status-codes"
import { githubInstallationRepository } from "@repo/db/repository/github-installation.repository"
import { VerifyInstallationResponse } from "@repo/shared/types/domain/github/github.types"
import { logger } from "@repo/shared/logger/index"

export class GithubInstallationVerificationService {
  private readonly accountRepository = accountRepository
  private readonly githubInstallationRepository = githubInstallationRepository

  async verifyGithubAppInstallation(
    userId: string,
    dto: GithubAppVerificationDto
  ): Promise<VerifyInstallationResponse> {
    try {
      const githubAccount =
        await this.accountRepository.findGithubAccountByUserId(userId)
      if (!githubAccount) {
        throw new ApiError(StatusCodes.NOT_FOUND, "Github account not found for the user.")
      }

      const installation =
        await this.githubInstallationRepository.findByGithubInstallationId(
          BigInt(dto.installationId)
        )
      if (!installation) {
        throw new ApiError(StatusCodes.NOT_FOUND, "Github app installation not found.")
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
