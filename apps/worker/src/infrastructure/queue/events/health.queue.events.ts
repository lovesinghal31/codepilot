import { QueueEvents } from "bullmq"
import { redis } from "@repo/shared/config/redis"
import { logger } from "@repo/shared/logger/index"
import { QUEUE_NAMES } from "@repo/shared/constants/queue"

export class HealthQueueEventsManager {
  private readonly healthQueueEvents: QueueEvents

  constructor() {
    this.healthQueueEvents = new QueueEvents(QUEUE_NAMES.HEALTH, {
      connection: redis.duplicate(),
    })
    this.initializeEvents()
  }

  private initializeEvents(): void {
    this.healthQueueEvents.on("waiting", ({ jobId }) => {
      logger.info({ jobId }, "Health job waiting")
    })

    this.healthQueueEvents.on("active", ({ jobId }) => {
      logger.info({ jobId }, "Health job active")
    })

    this.healthQueueEvents.on("completed", ({ jobId }) => {
      logger.info({ jobId }, "Health job completed")
    })

    this.healthQueueEvents.on("failed", ({ jobId, failedReason }) => {
      logger.error({ jobId, failedReason }, "Health job failed")
    })

    this.healthQueueEvents.on("stalled", ({ jobId }) => {
      logger.warn({ jobId }, "Health job stalled")
    })

    this.healthQueueEvents.on("error", (error) => {
      logger.error({ error }, "Health queue events error")
    })
  }

  public async close(): Promise<void> {
    await this.healthQueueEvents.close()
    logger.info("Health queue events closed")
  }
}

export const healthQueueEventsManager = new HealthQueueEventsManager()
