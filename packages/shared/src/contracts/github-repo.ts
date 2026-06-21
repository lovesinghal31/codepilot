export const GITHUB_REPOSITORY_JOB_NAMES = {
  INGEST: "github.repository.ingest",
  SYNC: "github.repository.sync",
} as const

export type GithubRepositoryJobName =
  (typeof GITHUB_REPOSITORY_JOB_NAMES)[keyof typeof GITHUB_REPOSITORY_JOB_NAMES]
