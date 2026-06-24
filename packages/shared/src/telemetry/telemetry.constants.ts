export const TELEMETRY_OPERATIONS = {
  RETRIEVAL: "retrieval",
  REPOSITORY_CHAT: "repository_chat",
  STREAMED_REPOSITORY_CHAT: "streamed_repository_chat",
  SEMANTIC_SEARCH: "semantic_search",
  EMBEDDING_GENERATION: "embedding_generation",
  REPOSITORY_OVERVIEW: "repository_overview",
  REPOSITORY_HEALTH: "repository_health",
  CACHE_HIT: "cache_hit",
  CACHE_MISS: "cache_miss",
  REPOSITORY_INGESTION: "repository_ingestion",
  REPOSITORY_INCREMENTAL_INGESTION: "repository_incremental_ingestion",
} as const

export type TelemetryOperation =
  (typeof TELEMETRY_OPERATIONS)[keyof typeof TELEMETRY_OPERATIONS]
