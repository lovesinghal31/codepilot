import { prisma } from "@repo/db"
import { queueModule } from "@/queue/queue.module.js"
import { PushEvent } from "@repo/shared/types/domain/github/github-events.types"
import { logger } from "@repo/shared/logger/index"

export class GithubPushService {
  async handle(payload: PushEvent) {
    logger.info(
      {
        repository: payload.repository.full_name,
        ref: payload.ref,
        pusher: payload.pusher.name,
      },
      "Received push webhook"
    )
    const repository = await prisma.repository.findFirst({
      where: {
        githubRepoId: BigInt(payload.repository.id),
      },
    })
    if (!repository) {
      logger.warn(
        {
          githubRepoId: payload.repository.id,
          fullName: payload.repository.full_name,
        },
        "Repository not found for push webhook"
      )
      return
    }
    const installationId = payload.installation?.id
    if (!installationId) {
      logger.warn(
        {
          githubRepoId: payload.repository.id,
          fullName: payload.repository.full_name,
        },
        "Installation ID not found for push webhook"
      )
      return
    }
    await prisma.repository.update({
      where: {
        id: repository.id,
      },
      data: {
        lastSyncedAt: new Date(),
      },
    })
    await queueModule.githubRepositoryProducer.sync({
      repositoryId: repository.id,
      installationId,
    })
  }
}
