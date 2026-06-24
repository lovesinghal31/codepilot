export const GITHUB_PULL_REQUEST_JOB_NAMES = {
  REVIEW: "github.pull.request.review",
} as const

export type GithubPullRequestJobName =
  (typeof GITHUB_PULL_REQUEST_JOB_NAMES)[keyof typeof GITHUB_PULL_REQUEST_JOB_NAMES]
