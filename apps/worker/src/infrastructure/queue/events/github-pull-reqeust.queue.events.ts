import { QueueEvents } from "bullmq"
import { redis } from "@repo/shared/config/redis"
import { logger } from "@repo/shared/logger/index"
import { QUEUE_NAMES } from "@repo/shared/constants/queue"

export class GithubPullRequestQueueEventsManager {
  private readonly pullRequestQueueEvents: QueueEvents

  constructor() {
    this.pullRequestQueueEvents = new QueueEvents(
      QUEUE_NAMES.GITHUB_PULL_REQUEST,
      {
        connection: redis.duplicate(),
      }
    )
    this.initializeEvents()
  }

  private initializeEvents(): void {
    this.pullRequestQueueEvents.on("waiting", ({ jobId }) => {
      logger.info({ jobId }, "Github pull request job waiting")
    })

    this.pullRequestQueueEvents.on("active", ({ jobId }) => {
      logger.info({ jobId }, "Github pull request job active")
    })

    this.pullRequestQueueEvents.on("completed", ({ jobId }) => {
      logger.info({ jobId }, "Github pull request job completed")
    })

    this.pullRequestQueueEvents.on("failed", ({ jobId, failedReason }) => {
      logger.error({ jobId, failedReason }, "Github pull request job failed")
    })

    this.pullRequestQueueEvents.on("stalled", ({ jobId }) => {
      logger.warn({ jobId }, "Github pull request job stalled")
    })

    this.pullRequestQueueEvents.on("error", (error) => {
      logger.error({ error }, "Github pull request queue events error")
    })
  }

  public async close(): Promise<void> {
    await this.pullRequestQueueEvents.close()
    logger.info("Github pull request queue events closed")
  }
}

export const githubPullRequestQueueEventsManager =
  new GithubPullRequestQueueEventsManager()
