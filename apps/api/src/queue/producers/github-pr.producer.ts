import { Queue } from "bullmq"
import { redis } from "@repo/shared/config/redis"
import { GITHUB_PULL_REQUEST_JOB_NAMES } from "@repo/shared/contracts/github-pr"
import { QUEUE_NAMES } from "@repo/shared/constants/queue"
import type { QueueJobDto } from "@repo/shared/registry/queue"
import { DEFAULT_JOB_OPTIONS } from "@/queue/config/queue.config.js"

export class GithubPullRequestProducer {
  private readonly queue: Queue

  constructor() {
    this.queue = new Queue(QUEUE_NAMES.GITHUB_PULL_REQUEST, {
      connection: redis.duplicate(),
      defaultJobOptions: DEFAULT_JOB_OPTIONS,
    })
  }

  async review(
    payload: QueueJobDto<typeof GITHUB_PULL_REQUEST_JOB_NAMES.REVIEW>
  ) {
    return this.queue.add(GITHUB_PULL_REQUEST_JOB_NAMES.REVIEW, payload, {
      jobId: `${GITHUB_PULL_REQUEST_JOB_NAMES.REVIEW}_${payload.installationId}_${payload.repositoryId}_${payload.pullRequestId}`,
      priority: 1,
    })
  }

  async close(): Promise<void> {
    await this.queue.close()
  }
}
