import { Worker, UnrecoverableError, type Job } from "bullmq"
import { redis } from "@repo/shared/config/redis"
import { logger } from "@repo/shared/logger/index"
import { REPOSITORY_JOB_NAMES } from "@repo/shared/contracts/repository"
import { QUEUE_NAMES } from "@repo/shared/constants/queue"
import { RepositoryIngestionProcessor } from "../processors/repository/repository-ingestion.processor.js"

export class RepositoryConsumer {
  private readonly worker: Worker
  private readonly repositoryIngestionProcessor =
    new RepositoryIngestionProcessor()

  constructor() {
    this.worker = new Worker(
      QUEUE_NAMES.REPOSITORY,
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
      case REPOSITORY_JOB_NAMES.INGEST_REPOSITORY:
        await this.repositoryIngestionProcessor.process(job)
        break
      default:
        throw new UnrecoverableError(`Unknown job name: ${job.name}`)
    }
  }

  private initializeEvents(): void {
    this.worker.on("ready", () => {
      logger.info("Repository worker is ready and listening for jobs...")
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
    logger.info("Repository worker has been closed")
  }
}

export const repositoryConsumer = new RepositoryConsumer()
