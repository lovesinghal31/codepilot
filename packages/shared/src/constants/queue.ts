export const QUEUE_NAMES = {
  EMAIL: "email",
  REPOSITORY: "repository",
  EMBEDDING: "embedding",
  OVERVIEW: "overview",
} as const

export type QueueName = (typeof QUEUE_NAMES)[keyof typeof QUEUE_NAMES]
