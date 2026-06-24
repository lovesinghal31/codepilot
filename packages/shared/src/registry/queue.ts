import type { z } from "zod"
import { EMAIL_JOB_NAMES } from "../contracts/email.js"
import { REPOSITORY_JOB_NAMES } from "../contracts/repository.js"
import { EMBEDDING_JOB_NAMES } from "../contracts/embedding.js"
import { OVERVIEW_JOB_NAMES } from "../contracts/overview.js"
import { HEALTH_JOB_NAMES } from "../contracts/health.js"
import { GITHUB_REPOSITORY_JOB_NAMES } from "../contracts/github-repo.js"
import { GITHUB_PULL_REQUEST_JOB_NAMES } from "../contracts/github-pr.js"
import {
  welcomeEmailSchema,
  loginAlertEmailSchema,
  verificationEmailSchema,
} from "../schemas/email.js"
import { ingestRepositorySchema } from "../schemas/repository.js"
import {
  generateEmbeddingsSchema,
  generateChunksEmbeddingsSchema,
} from "../schemas/embedding.js"
import { generateRepositoryOverviewSchema } from "../schemas/overview.js"
import { generateHealthSchema } from "../schemas/health.js"
import {
  ingestGithubRepositorySchema,
  incrementalIngestGithubRepositorySchema,
} from "../schemas/github-repo.js"
import { reviewGithubPullRequestSchema } from "../schemas/github-pr.js"

export const QUEUE_REGISTRY = {
  [EMAIL_JOB_NAMES.SEND_WELCOME_EMAIL]: welcomeEmailSchema,
  [EMAIL_JOB_NAMES.SEND_LOGIN_ALERT_EMAIL]: loginAlertEmailSchema,
  [EMAIL_JOB_NAMES.SEND_VERIFICATION_EMAIL]: verificationEmailSchema,
  [REPOSITORY_JOB_NAMES.INGEST_REPOSITORY]: ingestRepositorySchema,
  [EMBEDDING_JOB_NAMES.GENERATE_EMBEDDINGS]: generateEmbeddingsSchema,
  [EMBEDDING_JOB_NAMES.GENERATE_CHUNKS_EMBEDDINGS]:
    generateChunksEmbeddingsSchema,
  [OVERVIEW_JOB_NAMES.GENERATE_REPOSITORY_OVERVIEW]:
    generateRepositoryOverviewSchema,
  [HEALTH_JOB_NAMES.GENERATE_REPOSITORY_HEALTH]: generateHealthSchema,
  [GITHUB_REPOSITORY_JOB_NAMES.INGEST]: ingestGithubRepositorySchema,
  [GITHUB_REPOSITORY_JOB_NAMES.INCREMENTAL_INGEST]:
    incrementalIngestGithubRepositorySchema,
  [GITHUB_PULL_REQUEST_JOB_NAMES.REVIEW]: reviewGithubPullRequestSchema,
} as const

export type QueueRegistry = typeof QUEUE_REGISTRY
export type QueueJobName = keyof QueueRegistry
export type QueueJobDto<T extends QueueJobName> = z.infer<QueueRegistry[T]>
