import { Worker, UnrecoverableError, type Job } from "bullmq"
import { redis } from "@repo/shared/config/redis"
import { logger } from "@repo/shared/logger/index"
import { EMBEDDING_JOB_NAMES } from "@repo/shared/contracts/embedding"
import { QUEUE_NAMES } from "@repo/shared/constants/queue"
import { EmbeddingProcessor } from "../processors/ai/embedding.processor.js"
import {
  GenerateEmbeddingsDto,
  GenerateChunksEmbeddingsDto,
} from "@repo/shared/schemas/embedding"

export class EmbeddingConsumer {
  private readonly worker: Worker
  private readonly embeddingProcessor = new EmbeddingProcessor()

  constructor() {
    this.worker = new Worker(
      QUEUE_NAMES.EMBEDDING,
      this.processJob.bind(this),
      {
        connection: redis.duplicate(),
        concurrency: 5,
      }
    )
    this.initializeEvents()
  }

  private async processJob(job: Job): Promise<void> {
    logger.info({ jobId: job.id, jobName: job.name }, "Processing job")
    switch (job.name) {
      case EMBEDDING_JOB_NAMES.GENERATE_EMBEDDINGS:
        await this.embeddingProcessor.processRepository(
          job as Job<GenerateEmbeddingsDto>
        )
        break
      case EMBEDDING_JOB_NAMES.GENERATE_CHUNKS_EMBEDDINGS:
        await this.embeddingProcessor.processChunkIds(
          job as Job<GenerateChunksEmbeddingsDto>
        )
        break
      default:
        throw new UnrecoverableError(`Unknown job name: ${job.name}`)
    }
  }

  private initializeEvents(): void {
    this.worker.on("ready", () => {
      logger.info("Embedding worker is ready and listening for jobs...")
    })

    this.worker.on("completed", (job) => {
      logger.info({ jobId: job?.id }, "Job completed")
    })

    this.worker.on("failed", (job, error) => {
      logger.error({ jobId: job?.id, error }, "Job failed")
    })

    this.worker.on("error", (error) => {
      logger.error({ error }, "Worker error")
    })

    this.worker.on("stalled", (jobId) => {
      logger.info({ jobId }, "Job stalled")
    })
  }

  public async close(): Promise<void> {
    await this.worker.close()
    logger.info("Embedding worker has been closed")
  }
}

export const embeddingConsumer = new EmbeddingConsumer()
