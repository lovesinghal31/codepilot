export const HEALTH_JOB_NAMES = {
  GENERATE_REPOSITORY_HEALTH: "repository.health.generate",
} as const

export type HealthJobName =
  (typeof HEALTH_JOB_NAMES)[keyof typeof HEALTH_JOB_NAMES]
