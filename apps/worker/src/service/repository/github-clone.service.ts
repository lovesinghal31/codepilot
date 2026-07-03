import fs from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import { prisma } from "@repo/db"
import { simpleGit } from "simple-git"
import { logger } from "@repo/shared/logger/index"
import { CryptoService } from "@repo/shared/lib/crypto"
import {accountRepository} from "@repo/db/repository/account.repository"

class GithubCloneService {
  private readonly cryptoService = CryptoService.getInstance()
  private readonly accountRepository = accountRepository

  async clone(repositoryId: string): Promise<string> {
    const repository = await prisma.repository.findUnique({
      where: {
        id: repositoryId,
      },
      select: {
        id: true,
        cloneUrl: true,
        defaultBranch: true,
        userId: true,
      },
    })
    if (!repository) {
      logger.error({ repositoryId }, "Repository not found")
      throw new Error(`Repository with id ${repositoryId} not found`)
    }
    const userAccount = await this.accountRepository.findGithubAccountByUserId(repository.userId)
    if (!userAccount) {
      logger.error({ userId: repository.userId }, "User account not found")
      throw new Error(`User account for user ${repository.userId} not found`)
    }
    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "codepilot-repo-"))
    const authenticatedUrl = this.buildCloneUrl(
      repository.cloneUrl,
      userAccount.accessTokenEncrypted
    )
    logger.info(
      {
        repositoryId: repository.id,
        tempDir,
      },
      "Cloning repository"
    )
    const git = simpleGit({
      progress: ({ progress }) => {
        logger.debug(
          {
            repositoryId: repository.id,
            progress,
          },
          "Cloning progress"
        )
      },
    })
    try {
      await Promise.race([
        git.clone(authenticatedUrl, tempDir, [
          "--depth",
          "1",
          "--branch",
          repository.defaultBranch,
          "--single-branch",
        ]),
        this.timeout(60_000),
      ])
      logger.info(
        {
          repositoryId: repository.id,
          tempDir,
        },
        "Repository cloned successfully"
      )
      return tempDir
    } catch (error) {
      logger.debug("Cloning failed, cleaning up repository")
      await this.cleanup(tempDir)
      logger.error(
        {
          repositoryId,
          error,
        },
        "Failed to clone repository"
      )
      throw error
    }
  }

  public async cleanup(repositoryPath: string) {
    try {
      await fs.rm(repositoryPath, {
        recursive: true,
        force: true,
      })
      logger.info(
        {
          repositoryPath,
        },
        "Repository cleaned up successfully"
      )
    } catch (error) {
      logger.warn(
        {
          repositoryPath,
          error,
        },
        "Failed to clean up repository"
      )
    }
  }

  private buildCloneUrl(
    cloneUrl: string,
    encryptedToken?: string | null
  ): string {
    /**
     * Public repository
     */
    if (!encryptedToken) {
      return cloneUrl
    }
    /**
     * Private repository
     */
    const url = new URL(cloneUrl)
    url.username = "oauth2"
    url.password = this.cryptoService.decrypt(encryptedToken)
    return url.toString()
  }

  private timeout(ms: number): Promise<never> {
    return new Promise((_, reject) => {
      setTimeout(() => {
        reject(new Error("Repository clone timeout"))
      }, ms)
    })
  }
}

export const githubCloneService = new GithubCloneService()
