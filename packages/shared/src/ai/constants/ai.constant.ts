export const AI_CONSTANTS = {
  DEFAULT_TIMEOUT: 30_000, // 30 seconds
  MAX_RETRIES: 3,
  RETRY_DELAY_MS: 1000, // 1 second
  EMBEDDING_DIMENSION: 768,
  CHAT_DEFAULTS: {
    temperature: 0.2,
    topP: 0.9,
    maxTokens: 1000,
  },
  RAG: {
    TOP_K: 8,
    MAX_CONTENT_CHUNKS: 10,
    MAX_CONTENT_TOKENS: 6000,
  },
} as const
