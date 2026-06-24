import { Worker, UnrecoverableError, type Job } from "bullmq"
import { redis } from "@repo/shared/config/redis"
import { logger } from "@repo/shared/logger/index"
import { GITHUB_PULL_REQUEST_JOB_NAMES } from "@repo/shared/contracts/github-pr"
import { QUEUE_NAMES } from "@repo/shared/constants/queue"
import { GithubPullRequestProcessor } from "../processors/github/github-pull-reqeust.processor.js"
import { ReviewGithubPullRequestDto } from "@repo/shared/schemas/github-pr"

export class GithubPullRequestConsumer {
  private readonly worker: Worker
  private readonly githubPullRequestProcessor = new GithubPullRequestProcessor()

  constructor() {
    this.worker = new Worker(
      QUEUE_NAMES.GITHUB_PULL_REQUEST,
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
      case GITHUB_PULL_REQUEST_JOB_NAMES.REVIEW:
        await this.githubPullRequestProcessor.processReview(
          job as Job<ReviewGithubPullRequestDto>
        )
        break
      default:
        throw new UnrecoverableError(`Unknown job name: ${job.name}`)
    }
  }

  private initializeEvents(): void {
    this.worker.on("ready", () => {
      logger.info(
        "Github Pull Request worker is ready and listening for jobs..."
      )
    })

    this.worker.on("completed", (job) => {
      logger.info({ jobId: job?.id }, "Github Pull Request job completed")
    })

    this.worker.on("failed", (job, error) => {
      logger.error({ jobId: job?.id, error }, "Github Pull Request job failed")
    })

    this.worker.on("error", (error) => {
      logger.error({ error }, "Github Pull Request worker error")
    })

    this.worker.on("stalled", (jobId) => {
      logger.info({ jobId }, "Github Pull Request job stalled")
    })
  }

  public async close(): Promise<void> {
    await this.worker.close()
    logger.info("Github Pull Request worker has been closed")
  }
}

export const githubPullRequestConsumer = new GithubPullRequestConsumer()
