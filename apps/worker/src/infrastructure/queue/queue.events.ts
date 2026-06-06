import { QueueEvents } from "bullmq"
import { redis } from "@repo/shared/config/redis"
import { logger } from "@repo/shared/logger/index"
import { QUEUE_NAMES } from "@repo/shared/constants/queue"

export class QueueEventsManager {
  private readonly emailQueueEvents: QueueEvents

  constructor() {
    this.emailQueueEvents = new QueueEvents(QUEUE_NAMES.EMAIL, {
      connection: redis.duplicate(),
    })
    this.initializeEvents()
  }

  private initializeEvents(): void {
    this.emailQueueEvents.on("waiting", ({ jobId }) => {
      logger.info(`Job waiting: ${jobId}`)
    })

    this.emailQueueEvents.on("active", ({ jobId }) => {
      logger.info(`Job active: ${jobId}`)
    })

    this.emailQueueEvents.on("completed", ({ jobId }) => {
      logger.info(`Job completed: ${jobId}`)
    })

    this.emailQueueEvents.on("failed", ({ jobId, failedReason }) => {
      logger.error(`Job ${jobId} failed: ${failedReason}`)
    })

    this.emailQueueEvents.on("stalled", ({ jobId }) => {
      logger.warn(`Job stalled: ${jobId}`)
    })

    this.emailQueueEvents.on("error", (error) => {
      logger.error(`Queue events error: ${error.message}`)
    })
  }

  public async close(): Promise<void> {
    await this.emailQueueEvents.close()
    logger.info("Queue events closed")
  }
}

export const queueEventsManager = new QueueEventsManager()
