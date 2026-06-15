import { QueueEvents } from "bullmq"
import { redis } from "@repo/shared/config/redis"
import { logger } from "@repo/shared/logger/index"
import { QUEUE_NAMES } from "@repo/shared/constants/queue"

export class EmbeddingQueueEventsManager {
  private readonly embeddingQueueEvents: QueueEvents

  constructor() {
    this.embeddingQueueEvents = new QueueEvents(QUEUE_NAMES.EMBEDDING, {
      connection: redis.duplicate(),
    })
    this.initializeEvents()
  }

  private initializeEvents(): void {
    this.embeddingQueueEvents.on("waiting", ({ jobId }) => {
      logger.info({ jobId }, "Embedding job waiting")
    })

    this.embeddingQueueEvents.on("active", ({ jobId }) => {
      logger.info({ jobId }, "Embedding job active")
    })

    this.embeddingQueueEvents.on("completed", ({ jobId }) => {
      logger.info({ jobId }, "Embedding job completed")
    })

    this.embeddingQueueEvents.on("failed", ({ jobId, failedReason }) => {
      logger.error({ jobId, failedReason }, "Embedding job failed")
    })

    this.embeddingQueueEvents.on("stalled", ({ jobId }) => {
      logger.warn({ jobId }, "Embedding job stalled")
    })

    this.embeddingQueueEvents.on("error", (error) => {
      logger.error({ error }, "Embedding queue events error")
    })
  }

  public async close(): Promise<void> {
    await this.embeddingQueueEvents.close()
    logger.info("Embedding queue events closed")
  }
}

export const embeddingQueueEventsManager = new EmbeddingQueueEventsManager()
