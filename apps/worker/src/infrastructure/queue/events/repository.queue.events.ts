import { QueueEvents } from "bullmq"
import { redis } from "@repo/shared/config/redis"
import { logger } from "@repo/shared/logger/index"
import { QUEUE_NAMES } from "@repo/shared/constants/queue"

export class RepositoryQueueEventsManager {
  private readonly repositoryQueueEvents: QueueEvents

  constructor() {
    this.repositoryQueueEvents = new QueueEvents(QUEUE_NAMES.REPOSITORY, {
      connection: redis.duplicate(),
    })
    this.initializeEvents()
  }

  private initializeEvents(): void {
    this.repositoryQueueEvents.on("waiting", ({ jobId }) => {
      logger.info({ jobId }, "Repository job waiting")
    })

    this.repositoryQueueEvents.on("active", ({ jobId }) => {
      logger.info({ jobId }, "Repository job active")
    })

    this.repositoryQueueEvents.on("completed", ({ jobId }) => {
      logger.info({ jobId }, "Repository job completed")
    })

    this.repositoryQueueEvents.on("failed", ({ jobId, failedReason }) => {
      logger.error({ jobId, failedReason }, "Repository job failed")
    })

    this.repositoryQueueEvents.on("stalled", ({ jobId }) => {
      logger.warn({ jobId }, "Repository job stalled")
    })

    this.repositoryQueueEvents.on("error", (error) => {
      logger.error({ error }, "Repository queue events error")
    })
  }

  public async close(): Promise<void> {
    await this.repositoryQueueEvents.close()
    logger.info("Repository queue events closed")
  }
}

export const repositoryQueueEventsManager = new RepositoryQueueEventsManager()
