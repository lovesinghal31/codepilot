import { Queue } from "bullmq"
import { redis } from "@repo/shared/config/redis"
import { HEALTH_JOB_NAMES } from "@repo/shared/contracts/health"
import { QUEUE_NAMES } from "@repo/shared/constants/queue"
import type { QueueJobDto } from "@repo/shared/registry/queue"
import { DEFAULT_JOB_OPTIONS } from "@/internal-queue/config/queue.config.js"

export class HealthProducer {
  private readonly queue: Queue

  constructor() {
    this.queue = new Queue(QUEUE_NAMES.HEALTH, {
      connection: redis.duplicate(),
      defaultJobOptions: DEFAULT_JOB_OPTIONS,
    })
  }

  async generateRepositoryHealth(
    payload: QueueJobDto<typeof HEALTH_JOB_NAMES.GENERATE_REPOSITORY_HEALTH>
  ) {
    return this.queue.add(
      HEALTH_JOB_NAMES.GENERATE_REPOSITORY_HEALTH,
      payload,
      {
        jobId: `${HEALTH_JOB_NAMES.GENERATE_REPOSITORY_HEALTH}_${payload.repositoryId}_${payload.afterCommitSha ?? "latest"}`,
        priority: 1,
      }
    )
  }

  async close(): Promise<void> {
    await this.queue.close()
  }
}
