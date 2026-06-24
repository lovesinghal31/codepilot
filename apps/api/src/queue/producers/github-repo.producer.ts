import { Queue, JobsOptions } from "bullmq"
import { redis } from "@repo/shared/config/redis"
import { GITHUB_REPOSITORY_JOB_NAMES } from "@repo/shared/contracts/github-repo"
import { QUEUE_NAMES } from "@repo/shared/constants/queue"
import type { QueueJobDto } from "@repo/shared/registry/queue"
import { DEFAULT_JOB_OPTIONS } from "@/queue/config/queue.config.js"

export class GithubRepositoryProducer {
  private readonly queue: Queue

  constructor() {
    this.queue = new Queue(QUEUE_NAMES.GITHUB_REPOSITORY, {
      connection: redis.duplicate(),
      defaultJobOptions: DEFAULT_JOB_OPTIONS,
    })
  }

  async ingest(
    payload: QueueJobDto<typeof GITHUB_REPOSITORY_JOB_NAMES.INGEST>
  ) {
    return this.queue.add(GITHUB_REPOSITORY_JOB_NAMES.INGEST, payload, {
      jobId: `${GITHUB_REPOSITORY_JOB_NAMES.INGEST}_${payload.githubRepoId}_${payload.installationId}`,
      priority: 1,
    })
  }

  async ingestBulk(
    payloads: Array<QueueJobDto<typeof GITHUB_REPOSITORY_JOB_NAMES.INGEST>>
  ) {
    return this.queue.addBulk(
      payloads.map((payload) => ({
        name: GITHUB_REPOSITORY_JOB_NAMES.INGEST,
        data: payload,
        opts: {
          jobId: `${GITHUB_REPOSITORY_JOB_NAMES.INGEST}_${payload.githubRepoId}_${payload.installationId}`,
          priority: 1,
        } satisfies JobsOptions,
      }))
    )
  }

  async incrementalIngest(
    payload: QueueJobDto<typeof GITHUB_REPOSITORY_JOB_NAMES.INCREMENTAL_INGEST>
  ) {
    return this.queue.add(
      GITHUB_REPOSITORY_JOB_NAMES.INCREMENTAL_INGEST,
      payload,
      {
        jobId: `${GITHUB_REPOSITORY_JOB_NAMES.INCREMENTAL_INGEST}_${payload.githubRepoId}_${payload.afterCommitSha}`,
        priority: 1,
      }
    )
  }

  async close(): Promise<void> {
    await this.queue.close()
  }
}
