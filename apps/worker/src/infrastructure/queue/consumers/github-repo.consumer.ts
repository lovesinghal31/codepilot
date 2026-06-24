import { Worker, UnrecoverableError, type Job } from "bullmq"
import { redis } from "@repo/shared/config/redis"
import { logger } from "@repo/shared/logger/index"
import { GITHUB_REPOSITORY_JOB_NAMES } from "@repo/shared/contracts/github-repo"
import { QUEUE_NAMES } from "@repo/shared/constants/queue"
import { GithubRepositoryIngestionProcessor } from "../processors/github/github-repo-ingest.processros.js"
import {
  IncrementalIngestGithubRepositoryDto,
  IngestGithubRepositoryDto,
} from "@repo/shared/schemas/github-repo"

export class GithubRepositoryConsumer {
  private readonly worker: Worker
  private readonly githubRepositoryIngestionProcessor =
    new GithubRepositoryIngestionProcessor()

  constructor() {
    this.worker = new Worker(
      QUEUE_NAMES.GITHUB_REPOSITORY,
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
      case GITHUB_REPOSITORY_JOB_NAMES.INGEST:
        await this.githubRepositoryIngestionProcessor.processIngest(
          job as Job<IngestGithubRepositoryDto>
        )
        break
      case GITHUB_REPOSITORY_JOB_NAMES.INCREMENTAL_INGEST:
        await this.githubRepositoryIngestionProcessor.processIncrementalIngest(
          job as Job<IncrementalIngestGithubRepositoryDto>
        )
        break
      default:
        throw new UnrecoverableError(`Unknown job name: ${job.name}`)
    }
  }

  private initializeEvents(): void {
    this.worker.on("ready", () => {
      logger.info("Github Repository worker is ready and listening for jobs...")
    })

    this.worker.on("completed", (job) => {
      logger.info({ jobId: job?.id }, "Github Repository job completed")
    })

    this.worker.on("failed", (job, error) => {
      logger.error({ jobId: job?.id, error }, "Github Repository job failed")
    })

    this.worker.on("error", (error) => {
      logger.error({ error }, "Github Repository worker error")
    })

    this.worker.on("stalled", (jobId) => {
      logger.info({ jobId }, "Github Repository job stalled")
    })
  }

  public async close(): Promise<void> {
    await this.worker.close()
    logger.info("Github Repository worker has been closed")
  }
}

export const githubRepositoryConsumer = new GithubRepositoryConsumer()
