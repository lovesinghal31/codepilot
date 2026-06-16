import { Worker, UnrecoverableError, type Job } from "bullmq"
import { redis } from "@repo/shared/config/redis"
import { logger } from "@repo/shared/logger/index"
import { OVERVIEW_JOB_NAMES } from "@repo/shared/contracts/overview"
import { QUEUE_NAMES } from "@repo/shared/constants/queue"
import { OverviewProcessor } from "../processors/ai/overview.processor.js"
import { GenerateRepositoryOverviewDto } from "@repo/shared/schemas/overview"

export class OverviewConsumer {
  private readonly worker: Worker
  private readonly overviewProcessor = new OverviewProcessor()

  constructor() {
    this.worker = new Worker(QUEUE_NAMES.OVERVIEW, this.processJob.bind(this), {
      connection: redis.duplicate(),
      concurrency: 5,
    })
    this.initializeEvents()
  }

  private async processJob(
    job: Job<GenerateRepositoryOverviewDto>
  ): Promise<void> {
    logger.info({ jobId: job.id, jobName: job.name }, "Processing job")
    switch (job.name) {
      case OVERVIEW_JOB_NAMES.GENERATE_REPOSITORY_OVERVIEW:
        await this.overviewProcessor.process(job)
        break
      default:
        throw new UnrecoverableError(`Unknown job name: ${job.name}`)
    }
  }

  private initializeEvents(): void {
    this.worker.on("ready", () => {
      logger.info("Overview worker is ready and listening for jobs...")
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
    logger.info("Overview worker has been closed")
  }
}

export const overviewConsumer = new OverviewConsumer()
