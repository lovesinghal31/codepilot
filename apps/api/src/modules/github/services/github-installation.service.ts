import { logger } from "@repo/shared/logger/index"
import { InstallationEvent } from "@repo/shared/types/domain/github/github-events.types"
import { queueModule } from "@/queue/queue.module.js"
import { accountRepository } from "@repo/db/repository/account.repository"
import { githubInstallationRepository } from "@repo/db/repository/github-installation.repository"

export class GithubInstallationService {
  private readonly accountRepository = accountRepository
  private readonly githubInstallationRepository = githubInstallationRepository

  async handle(payload: InstallationEvent) {
    switch (payload.action) {
      case "created":
        return this.created(payload)
      case "deleted":
        return this.deleted(payload)
      case "suspend":
        return this.suspended(payload)
      case "unsuspend":
        return this.unsuspended(payload)
      default:
        logger.warn(
          { action: payload.action },
          "Unhandled installation event action"
        )
        return
    }
  }

  private async created(payload: InstallationEvent) {
    logger.info(
      {
        action: payload.action,
        installationId: payload.installation.id,
        clientId: payload.installation.account.id,
      },
      "Handling installation created event"
    )

    const account = await this.accountRepository.findAccountByProviderAccountId(
      payload.installation.account.id.toString()
    )

    if (!account) {
      logger.error(
        {
          clientId: payload.installation.account.id,
        },
        "No user found for installation account"
      )
      return
    }

    await this.githubInstallationRepository.upsert(
      BigInt(payload.installation.id),
      {
        accountId: payload.installation.account.id,
        accountType: payload.installation.account.type,
        accountLogin: payload.installation.account.login,
        userId: account.userId,
      }
    )

    const repositories = payload.repositories
    if (repositories) {
      logger.info(
        {
          installationId: payload.installation.id,
          repositoryCount: repositories.length,
        },
        "Adding repositories to the queue for installation ID"
      )
      await queueModule.githubRepositoryProducer.ingestBulk(
        repositories.map((repository) => ({
          installationId: payload.installation.id,
          githubRepoId: repository.id,
          owner: payload.installation.account.login,
          name: repository.name,
        }))
      )
    }
  }

  private async suspended(payload: InstallationEvent) {
    logger.info(
      {
        action: payload.action,
        installationId: payload.installation.id,
        clientId: payload.installation.account.id,
      },
      "Handling installation suspended event"
    )
    await this.githubInstallationRepository.suspend(
      BigInt(payload.installation.id)
    )
  }

  private async unsuspended(payload: InstallationEvent) {
    logger.info(
      {
        action: payload.action,
        installationId: payload.installation.id,
        clientId: payload.installation.account.id,
      },
      "Handling installation unsuspended event"
    )
    await this.githubInstallationRepository.unsuspend(
      BigInt(payload.installation.id)
    )
  }

  private async deleted(payload: InstallationEvent) {
    logger.info(
      {
        action: payload.action,
        installationId: payload.installation.id,
        clientId: payload.installation.account.id,
      },
      "Handling installation deleted event"
    )
    await this.githubInstallationRepository.delete(
      BigInt(payload.installation.id)
    )
  }
}
