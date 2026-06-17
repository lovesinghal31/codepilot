import { Worker, UnrecoverableError, type Job } from "bullmq"
import { redis } from "@repo/shared/config/redis"
import { logger } from "@repo/shared/logger/index"
import { HEALTH_JOB_NAMES } from "@repo/shared/contracts/health"
import { QUEUE_NAMES } from "@repo/shared/constants/queue"
import { HealthProcessor } from "../processors/ai/health.processor.js"
import { GenerateHealthDto } from "@repo/shared/schemas/health"

export class HealthConsumer {
  private readonly worker: Worker
  private readonly healthProcessor = new HealthProcessor()

  constructor() {
    this.worker = new Worker(QUEUE_NAMES.HEALTH, this.processJob.bind(this), {
      connection: redis.duplicate(),
      concurrency: 5,
    })
    this.initializeEvents()
  }

  private async processJob(job: Job<GenerateHealthDto>): Promise<void> {
    logger.info({ jobId: job.id, jobName: job.name }, "Processing job")
    switch (job.name) {
      case HEALTH_JOB_NAMES.GENERATE_REPOSITORY_HEALTH:
        await this.healthProcessor.process(job)
        break
      default:
        throw new UnrecoverableError(`Unknown job name: ${job.name}`)
    }
  }

  private initializeEvents(): void {
    this.worker.on("ready", () => {
      logger.info("Health worker is ready and listening for jobs...")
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
    logger.info("Health worker has been closed")
  }
}

export const healthConsumer = new HealthConsumer()
