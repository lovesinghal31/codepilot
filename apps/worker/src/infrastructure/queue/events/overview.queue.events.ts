import { QueueEvents } from "bullmq"
import { redis } from "@repo/shared/config/redis"
import { logger } from "@repo/shared/logger/index"
import { QUEUE_NAMES } from "@repo/shared/constants/queue"

export class OverviewQueueEventsManager {
  private readonly overviewQueueEvents: QueueEvents

  constructor() {
    this.overviewQueueEvents = new QueueEvents(QUEUE_NAMES.OVERVIEW, {
      connection: redis.duplicate(),
    })
    this.initializeEvents()
  }

  private initializeEvents(): void {
    this.overviewQueueEvents.on("waiting", ({ jobId }) => {
      logger.info({ jobId }, "Overview job waiting")
    })

    this.overviewQueueEvents.on("active", ({ jobId }) => {
      logger.info({ jobId }, "Overview job active")
    })

    this.overviewQueueEvents.on("completed", ({ jobId }) => {
      logger.info({ jobId }, "Overview job completed")
    })

    this.overviewQueueEvents.on("failed", ({ jobId, failedReason }) => {
      logger.error({ jobId, failedReason }, "Overview job failed")
    })

    this.overviewQueueEvents.on("stalled", ({ jobId }) => {
      logger.warn({ jobId }, "Overview job stalled")
    })

    this.overviewQueueEvents.on("error", (error) => {
      logger.error({ error }, "Overview queue events error")
    })
  }

  public async close(): Promise<void> {
    await this.overviewQueueEvents.close()
    logger.info("Overview queue events closed")
  }
}

export const overviewQueueEventsManager = new OverviewQueueEventsManager()
