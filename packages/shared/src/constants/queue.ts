export const QUEUE_NAMES = {
  EMAIL: "email",
  REPOSITORY: "repository",
  EMBEDDING: "embedding",
  OVERVIEW: "overview",
  HEALTH: "health",
  GITHUB_REPOSITORY: "github_repository",
  GITHUB_PULL_REQUEST: "github_pull_request",
} as const

export type QueueName = (typeof QUEUE_NAMES)[keyof typeof QUEUE_NAMES]
