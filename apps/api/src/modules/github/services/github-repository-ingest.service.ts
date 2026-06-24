import { logger } from "@repo/shared/logger/index"
import { GithubClientFactory } from "../github-client.factory.js"
import { GithubInstallationRepository } from "../repository/github-installation.repository.js"
import { GithubAppVerificationDto } from "@repo/shared/schemas/dto/github-app-verification.dto"
import { ApiError } from "@repo/shared/types/ApiError"
import { queueModule } from "@/queue/queue.module.js"

export class GithubRepositoryIngestService {
  private readonly githubInstallationRepository: GithubInstallationRepository

  constructor() {
    this.githubInstallationRepository = new GithubInstallationRepository()
  }

  public async ingestRepositories(installationId: number): Promise<void> {
    try {
      const installation =
        await this.githubInstallationRepository.findByInstallationId(
          BigInt(installationId)
        )

      if (!installation) {
        throw new ApiError(404, "Github app installation not found.")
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
