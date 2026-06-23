import { Queue } from "bullmq"
import { redis } from "@repo/shared/config/redis"
import { EMBEDDING_JOB_NAMES } from "@repo/shared/contracts/embedding"
import { QUEUE_NAMES } from "@repo/shared/constants/queue"
import type { QueueJobDto } from "@repo/shared/registry/queue"
import { DEFAULT_JOB_OPTIONS } from "@/internal-queue/config/queue.config.js"

export class EmbeddingProducer {
  private readonly queue: Queue

  constructor() {
    this.queue = new Queue(QUEUE_NAMES.EMBEDDING, {
      connection: redis.duplicate(),
      defaultJobOptions: DEFAULT_JOB_OPTIONS,
    })
  }

  async generateEmbeddings(
    payload: QueueJobDto<typeof EMBEDDING_JOB_NAMES.GENERATE_EMBEDDINGS>
  ) {
    return this.queue.add(EMBEDDING_JOB_NAMES.GENERATE_EMBEDDINGS, payload, {
      jobId: `${EMBEDDING_JOB_NAMES.GENERATE_EMBEDDINGS}_${payload.repositoryId}`,
      priority: 2,
    })
  }

  async generateChunksEmbeddings(
    payload: QueueJobDto<typeof EMBEDDING_JOB_NAMES.GENERATE_CHUNKS_EMBEDDINGS>
  ) {
    return this.queue.add(
      EMBEDDING_JOB_NAMES.GENERATE_CHUNKS_EMBEDDINGS,
      payload,
      {
        jobId: `${EMBEDDING_JOB_NAMES.GENERATE_CHUNKS_EMBEDDINGS}_${payload.repositoryId}_${payload.chunkIds.length}`,
        priority: 2,
      }
    )
  }

  async close(): Promise<void> {
    await this.queue.close()
  }
}
