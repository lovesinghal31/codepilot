import { prisma } from "@repo/db"
import { logger } from "@repo/shared/logger/index"
import { ApiError } from "@repo/shared/types/ApiError"
import {
  githubRepositoriesSchema,
  githubRepositorySchema,
  type GithubRepository,
} from "@repo/shared/schemas/github"
import { CryptoService } from "@repo/shared/lib/crypto"

import { REPOSITORY_ERRORS } from "../repository.constants.js"

class GithubRepositoryProvider {
  private readonly cryptoService = CryptoService.getInstance()

  async getRepositories(userId: string): Promise<GithubRepository[]> {
    const token = await this.getAccessToken(userId)
    const response = await fetch(
      "https://api.github.com/user/repos?per_page=100&sort=updated",
      {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/vnd.github+json",
          "User-Agent": "codepilot",
        },
      }
    )
    if (!response.ok) {
      throw new ApiError(502, "Failed to fetch repositories from GitHub")
    }
    const data = await response.json()
    const parsed = githubRepositoriesSchema.safeParse(data)
    if (!parsed.success) {
      logger.error(parsed.error.issues, "Github repositories validation failed")
      throw new ApiError(500, "Invalid GitHub repositories response")
    }
    return parsed.data
  }

  async getRepository(
    userId: string,
    githubRepoId: number
  ): Promise<GithubRepository> {
    const token = await this.getAccessToken(userId)
    const response = await fetch(
      `https://api.github.com/repositories/${githubRepoId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/vnd.github+json",
          "User-Agent": "codepilot",
        },
      }
    )
    if (!response.ok) {
      throw new ApiError(404, REPOSITORY_ERRORS.REPOSITORY_NOT_FOUND)
    }
    const data = await response.json()
    const parsed = githubRepositorySchema.safeParse(data)
    if (!parsed.success) {
      logger.error(parsed.error.issues, "Github repository validation failed")
      throw new ApiError(500, "Invalid GitHub repository response")
    }
    return parsed.data
  }

  private async getAccessToken(userId: string): Promise<string> {
    const account = await prisma.account.findFirst({
      where: {
        userId,
        provider: "GITHUB",
      },
      select: {
        accessTokenEncrypted: true,
      },
    })
    if (!account) {
      throw new ApiError(404, REPOSITORY_ERRORS.GITHUB_ACCOUNT_NOT_FOUND)
    }
    if (!account.accessTokenEncrypted) {
      throw new ApiError(401, "Github token missing")
    }
    return this.cryptoService.decrypt(account.accessTokenEncrypted)
  }
}

export const githubRepositoryProvider = new GithubRepositoryProvider()
