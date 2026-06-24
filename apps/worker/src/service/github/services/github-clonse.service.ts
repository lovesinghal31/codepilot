import fs from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import { simpleGit } from "simple-git"
import { logger } from "@repo/shared/logger/index"
import { GithubAppService } from "./github-app.service.js"

export interface CloneGithubAppRepositoryDto {
  installationId: number
  owner: string
  repository: string
  defaultBranch: string
}

class GithubCloneService {
  private readonly gitubAppService = GithubAppService.getInstance()

  public async cloneGithubAppRepository(
    dto: CloneGithubAppRepositoryDto
  ): Promise<string> {
    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "codepilot-repo-"))
    const token = await this.gitubAppService.getInstallationToken(
      dto.installationId
    )
    const cloneUrl = this.buildCloneUrl(dto.owner, dto.repository, token)

    logger.info(
      {
        installationId: dto.installationId,
        owner: dto.owner,
        repository: dto.repository,
        tempDir,
      },
      "Cloning repository"
    )

    const git = simpleGit({
      progress: ({ progress }) => {
        logger.debug(
          {
            repository: dto.repository,
            progress,
          },
          "Repository clone progress"
        )
      },
    })

    try {
      await Promise.race([
        git.clone(cloneUrl, tempDir, [
          "--depth",
          "1",
          "--branch",
          dto.defaultBranch,
          "--single-branch",
        ]),
        this.timeout(60_000),
      ])
      logger.info(
        {
          owner: dto.owner,
          repository: dto.repository,
        },
        "Repository cloned successfully"
      )
      return tempDir
    } catch (error) {
      await this.cleanup(tempDir)
      logger.error(
        {
          owner: dto.owner,
          repository: dto.repository,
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
    owner: string,
    repository: string,
    token: string
  ): string {
    return (
      `https://x-access-token:${token}` +
      `@github.com/${owner}/${repository}.git`
    )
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
