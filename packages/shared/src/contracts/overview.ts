export const OVERVIEW_JOB_NAMES = {
  GENERATE_REPOSITORY_OVERVIEW: "repository.overview.generate",
} as const

export type OverviewJobName =
  (typeof OVERVIEW_JOB_NAMES)[keyof typeof OVERVIEW_JOB_NAMES]
