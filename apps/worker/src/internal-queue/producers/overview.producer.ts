import { Queue } from "bullmq"
import { redis } from "@repo/shared/config/redis"
import { OVERVIEW_JOB_NAMES } from "@repo/shared/contracts/overview"
import { QUEUE_NAMES } from "@repo/shared/constants/queue"
import type { QueueJobDto } from "@repo/shared/registry/queue"
import { DEFAULT_JOB_OPTIONS } from "@/internal-queue/config/queue.config.js"

export class OverviewProducer {
  private readonly queue: Queue

  constructor() {
    this.queue = new Queue(QUEUE_NAMES.OVERVIEW, {
      connection: redis.duplicate(),
      defaultJobOptions: DEFAULT_JOB_OPTIONS,
    })
  }

  async generateRepositoryOverview(
    payload: QueueJobDto<typeof OVERVIEW_JOB_NAMES.GENERATE_REPOSITORY_OVERVIEW>
  ) {
    return this.queue.add(
      OVERVIEW_JOB_NAMES.GENERATE_REPOSITORY_OVERVIEW,
      payload,
      {
        jobId: `${OVERVIEW_JOB_NAMES.GENERATE_REPOSITORY_OVERVIEW}_${payload.repositoryId}_${payload.afterCommitSha ?? "latest"}`,
        priority: 1,
      }
    )
  }

  async close(): Promise<void> {
    await this.queue.close()
  }
}
