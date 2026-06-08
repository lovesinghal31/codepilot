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
      logger.info({ jobId }, "Job waiting")
    })

    this.emailQueueEvents.on("active", ({ jobId }) => {
      logger.info({ jobId }, "Job active")
    })

    this.emailQueueEvents.on("completed", ({ jobId }) => {
      logger.info({ jobId }, "Job completed")
    })

    this.emailQueueEvents.on("failed", ({ jobId, failedReason }) => {
      logger.error({ jobId, failedReason }, "Job failed")
    })

    this.emailQueueEvents.on("stalled", ({ jobId }) => {
      logger.warn({ jobId }, "Job stalled")
    })

    this.emailQueueEvents.on("error", (error) => {
      logger.error({ error }, "Queue events error")
    })
  }

  public async close(): Promise<void> {
    await this.emailQueueEvents.close()
    logger.info("Queue events closed")
  }
}

export const queueEventsManager = new QueueEventsManager()
