import { Queue } from "bullmq"
import { redis } from "@repo/shared/config/redis"
import { REPOSITORY_JOB_NAMES } from "@repo/shared/contracts/repository"
import { QUEUE_NAMES } from "@repo/shared/constants/queue"
import type { QueueJobDto } from "@repo/shared/registry/queue"
import { DEFAULT_JOB_OPTIONS } from "@/queue/config/queue.config.js"

export class RepositoryProducer {
  private readonly queue: Queue

  constructor() {
    this.queue = new Queue(QUEUE_NAMES.REPOSITORY, {
      connection: redis.duplicate(),
      defaultJobOptions: DEFAULT_JOB_OPTIONS,
    })
  }

  async ingestRepository(
    payload: QueueJobDto<typeof REPOSITORY_JOB_NAMES.INGEST_REPOSITORY>
  ) {
    return this.queue.add(REPOSITORY_JOB_NAMES.INGEST_REPOSITORY, payload, {
      jobId: `${REPOSITORY_JOB_NAMES.INGEST_REPOSITORY}_${payload.repositoryId}_${payload.ingestionId}`,
      priority: 1,
    })
  }

  async close(): Promise<void> {
    await this.queue.close()
  }
}
