import { logger } from "@repo/shared/logger/index"
import { queueModule } from "@/queue/queue.module.js"
import { InstallationRepositoriesEvent } from "@repo/shared/types/domain/github/github-events.types"
import { repositoryRepository } from "@repo/db/repository/repository.repository"

export class GithubRepositorySyncService {
  private readonly repositoryRepository = repositoryRepository
  async handle(payload: InstallationRepositoriesEvent) {
    await this.addRepositories(payload)
    await this.removeRepositories(payload)
  }

  private async addRepositories(payload: InstallationRepositoriesEvent) {
    logger.info(
      {
        githubInstallationId: payload.installation.id,
      },
      "Adding repositories to the queue for installation ID"
    )
    const owner = payload.installation.account.login
    await queueModule.githubRepositoryProducer.ingestBulk(
      payload.repositories_added.map((repo) => ({
        githubRepoId: repo.id,
        installationId: payload.installation.id,
        owner,
        name: repo.name,
      }))
    )
  }

  private async removeRepositories(payload: InstallationRepositoriesEvent) {
    const ids = payload.repositories_removed.map((repo) => BigInt(repo.id))
    await this.repositoryRepository.deleteRepositories(ids)
  }
}
