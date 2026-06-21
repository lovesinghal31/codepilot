import { QueueEvents } from "bullmq"
import { redis } from "@repo/shared/config/redis"
import { logger } from "@repo/shared/logger/index"
import { QUEUE_NAMES } from "@repo/shared/constants/queue"

export class GithubRepositoryQueueEventsManager {
  private readonly repositoryQueueEvents: QueueEvents

  constructor() {
    this.repositoryQueueEvents = new QueueEvents(
      QUEUE_NAMES.GITHUB_REPOSITORY,
      {
        connection: redis.duplicate(),
      }
    )
    this.initializeEvents()
  }

  private initializeEvents(): void {
    this.repositoryQueueEvents.on("waiting", ({ jobId }) => {
      logger.info({ jobId }, "Github repository job waiting")
    })

    this.repositoryQueueEvents.on("active", ({ jobId }) => {
      logger.info({ jobId }, "Github repository job active")
    })

    this.repositoryQueueEvents.on("completed", ({ jobId }) => {
      logger.info({ jobId }, "Github repository job completed")
    })

    this.repositoryQueueEvents.on("failed", ({ jobId, failedReason }) => {
      logger.error({ jobId, failedReason }, "Github repository job failed")
    })

    this.repositoryQueueEvents.on("stalled", ({ jobId }) => {
      logger.warn({ jobId }, "Github repository job stalled")
    })

    this.repositoryQueueEvents.on("error", (error) => {
      logger.error({ error }, "Github repository queue events error")
    })
  }

  public async close(): Promise<void> {
    await this.repositoryQueueEvents.close()
    logger.info("Github repository queue events closed")
  }
}

export const githubRepositoryQueueEventsManager =
  new GithubRepositoryQueueEventsManager()
