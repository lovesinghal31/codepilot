export const GITHUB_REPOSITORY_JOB_NAMES = {
  INGEST: "github.repository.ingest",
  INCREMENTAL_INGEST: "github.repository.incremental_ingest",
} as const

export type GithubRepositoryJobName =
  (typeof GITHUB_REPOSITORY_JOB_NAMES)[keyof typeof GITHUB_REPOSITORY_JOB_NAMES]
