import type { NextFunction, Request, Response } from "express"
import { ApiError } from "@repo/shared/types/ApiError"
import { ApiResponse } from "@repo/shared/types/ApiResponse"
import { safeJson } from "@repo/shared/utils/serialize"
import type { GithubAppVerificationDto } from "@repo/shared/schemas/dto/github-app-verification.dto"
import { logger } from "@repo/shared/logger/index"
import { GithubInstallationVerificationService } from "./services/github-installation-verification.service.js"
import { GithubRepositoryIngestService } from "./services/github-repository-ingest.service.js"
import { VerifyInstallationResponse } from "@repo/shared/types/domain/github/github.types"

export class GithubController {
  private readonly githubInstallationVerificationService: GithubInstallationVerificationService
  private readonly githubRepositoryIngestService: GithubRepositoryIngestService

  constructor() {
    this.githubInstallationVerificationService =
      new GithubInstallationVerificationService()
    this.githubRepositoryIngestService = new GithubRepositoryIngestService()
  }

  public verifyInstallation = async (
    req: Request<
      Record<string, never>,
      ApiResponse<VerifyInstallationResponse>,
      GithubAppVerificationDto
    >,
    res: Response<ApiResponse<VerifyInstallationResponse>>,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = req.user?.id
      if (!userId) {
        logger.error(
          "Unauthorized access to GitHub installation verification endpoint"
        )
        throw new ApiError(401, "Unauthorized")
      }

      const result =
        await this.githubInstallationVerificationService.verifyGithubAppInstallation(
          userId,
          {
            installationId: req.body.installationId,
          }
        )

      if (result.verified) {
        await this.githubRepositoryIngestService.ingestRepositories(
          Number(result.installationId)
        )
      }

      res
        .status(200)
        .json(
          new ApiResponse<VerifyInstallationResponse>(
            true,
            "GitHub app installation verification result",
            safeJson(result)
          )
        )
    } catch (error) {
      next(error)
    }
  }
}
