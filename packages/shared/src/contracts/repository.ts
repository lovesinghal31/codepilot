export const REPOSITORY_JOB_NAMES = {
  INGEST_REPOSITORY: "repository.ingest",
} as const

export type RepositoryJobName =
  (typeof REPOSITORY_JOB_NAMES)[keyof typeof REPOSITORY_JOB_NAMES]
