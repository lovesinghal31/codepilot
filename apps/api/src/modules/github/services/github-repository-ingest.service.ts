import { logger } from "@repo/shared/logger/index"
import { GithubClientFactory } from "../github-client.factory.js"
import { githubInstallationRepository } from "@repo/db/repository/github-installation.repository"
import { ApiError } from "@repo/shared/types/ApiError"
import { StatusCodes } from "http-status-codes"
import { queueModule } from "@/queue/queue.module.js"

export class GithubRepositoryIngestService {
  private readonly githubInstallationRepository = githubInstallationRepository

  public async ingestRepositories(installationId: number): Promise<void> {
    try {
      const installation =
        await this.githubInstallationRepository.findByGithubInstallationId(
          BigInt(installationId)
        )

      if (!installation) {
        throw new ApiError(StatusCodes.NOT_FOUND, "Github app installation not found.")
      }

      const github = await GithubClientFactory.create(installationId)

      const repositories = await github.paginate(
        github.rest.apps.listReposAccessibleToInstallation,
        {
          per_page: 100,
        }
      )

      logger.info(
        {
          installationId,
          repositories: repositories.length,
        },
        "ingesting repositories for GitHub app installation"
      )

      await queueModule.githubRepositoryProducer.ingestBulk(
        repositories.map((repo) => ({
          githubRepoId: repo.id,
          installationId,
          owner: repo.owner.login,
          name: repo.name,
        }))
      )

      logger.info(
        {
          installationId,
        },
        "Finished ingesting repositories for GitHub app installation"
      )
    } catch (error) {
      logger.error(
        {
          installationId,
          error,
        },
        "Error occurred while ingesting repositories for GitHub app installation"
      )
      throw error
    }
  }
}
