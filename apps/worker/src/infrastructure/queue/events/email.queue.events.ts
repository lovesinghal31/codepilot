import { QueueEvents } from "bullmq"
import { redis } from "@repo/shared/config/redis"
import { logger } from "@repo/shared/logger/index"
import { QUEUE_NAMES } from "@repo/shared/constants/queue"

export class EmailQueueEventsManager {
  private readonly emailQueueEvents: QueueEvents

  constructor() {
    this.emailQueueEvents = new QueueEvents(QUEUE_NAMES.EMAIL, {
      connection: redis.duplicate(),
    })
    this.initializeEvents()
  }

  private initializeEvents(): void {
    this.emailQueueEvents.on("waiting", ({ jobId }) => {
      logger.info({ jobId }, "Email job waiting")
    })

    this.emailQueueEvents.on("active", ({ jobId }) => {
      logger.info({ jobId }, "Email job active")
    })

    this.emailQueueEvents.on("completed", ({ jobId }) => {
      logger.info({ jobId }, "Email job completed")
    })

    this.emailQueueEvents.on("failed", ({ jobId, failedReason }) => {
      logger.error({ jobId, failedReason }, "Email job failed")
    })

    this.emailQueueEvents.on("stalled", ({ jobId }) => {
      logger.warn({ jobId }, "Email job stalled")
    })

    this.emailQueueEvents.on("error", (error) => {
      logger.error({ error }, "Email queue events error")
    })
  }

  public async close(): Promise<void> {
    await this.emailQueueEvents.close()
    logger.info("Email queue events closed")
  }
}

export const emailQueueEventsManager = new EmailQueueEventsManager()
