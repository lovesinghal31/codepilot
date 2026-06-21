import { prisma } from "@repo/db"
import { logger } from "@repo/shared/logger/index"
import { queueModule } from "@/queue/queue.module.js"
import { InstallationRepositoriesEvent } from "@repo/shared/types/domain/github/github-events.types"

export class GithubRepositorySyncService {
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
    await queueModule.githubRepositoryProducer.ingestBulk(
      payload.repositories_added.map((repo) => ({
        githubRepoId: Number(repo.id),
        installationId: Number(payload.installation.id),
      }))
    )
  }

  private async removeRepositories(payload: InstallationRepositoriesEvent) {
    const ids = payload.repositories_removed.map((repo) => BigInt(repo.id))
    await prisma.repository.deleteMany({
      where: {
        githubRepoId: {
          in: ids,
        },
      },
    })
  }
}
