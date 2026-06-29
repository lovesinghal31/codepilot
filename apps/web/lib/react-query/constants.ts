export const queryStaleTimes = {
  SHORT: 30_000,
  MEDIUM: 60_000,
  LONG: 5 * 60_000,
} as const

export const queryPollingIntervals = {
  INGESTION_STATUS: 3_000,
} as const

export const queryGcTimes = {
  SHORT: 30_000,
  MEDIUM: 60_000,
  LONG: 5 * 60_000,
} as const
