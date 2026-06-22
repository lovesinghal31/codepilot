export const GITHUB_REPOSITORY_JOB_NAMES = {
  INGEST: "github.repository.ingest",
} as const

export type GithubRepositoryJobName =
  (typeof GITHUB_REPOSITORY_JOB_NAMES)[keyof typeof GITHUB_REPOSITORY_JOB_NAMES]
