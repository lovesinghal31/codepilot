import { prisma } from "@repo/db"
import { logger } from "@repo/shared/logger/index"
import { InstallationEvent } from "@repo/shared/types/domain/github/github-events.types"
import { queueModule } from "@/queue/queue.module.js"
import { accountRepository } from "@repo/db/repository/account.repository"

export class GithubInstallationService {
  private readonly accountRepository = accountRepository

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

    await prisma.githubInstallation.upsert({
      where: {
        githubInstallationId: BigInt(payload.installation.id),
      },
      create: {
        githubInstallationId: BigInt(payload.installation.id),
        accountId: payload.installation.account.id,
        accountType: payload.installation.account.type,
        accountLogin: payload.installation.account.login,
        installedByUserId: account.userId,
      },
      update: {
        accountType: payload.installation.account.type,
        suspendedAt: null,
      },
    })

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
    await prisma.githubInstallation.update({
      where: {
        githubInstallationId: BigInt(payload.installation.id),
      },
      data: {
        suspendedAt: new Date(),
      },
    })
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
    await prisma.githubInstallation.update({
      where: {
        githubInstallationId: BigInt(payload.installation.id),
      },
      data: {
        suspendedAt: null,
      },
    })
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
    await prisma.githubInstallation.delete({
      where: {
        githubInstallationId: BigInt(payload.installation.id),
      },
    })
  }
}
