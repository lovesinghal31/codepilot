export const AI_CONSTANTS = {
  /**
   * Default timeout for AI provider requests.
   *
   * Provider-specific configuration can override this value.
   */
  DEFAULT_TIMEOUT: 30_000,

  /**
   * Maximum number of attempts for a retryable AI request.
   *
   * Total attempts = 1 initial attempt + retries.
   */
  MAX_RETRIES: 3,

  /**
   * Base delay used by the retry backoff strategy.
   *
   * The retry implementation should apply backoff/jitter rather
   * than using this as a fixed delay for every attempt.
   */
  RETRY_DELAY_MS: 1_000,

  /**
   * Expected embedding dimension for the configured embedding model.
   *
   * Must match the pgvector column dimension.
   */
  EMBEDDING_DIMENSION: 768,

  /**
   * Default parameters used for chat generation.
   *
   * Individual requests may override these values.
   */
  CHAT_DEFAULTS: {
    temperature: 0.2,
    topP: 0.9,
    maxTokens: 1_000,
  },

  /**
   * Retrieval-Augmented Generation configuration.
   */
  RAG: {
    /**
     * Number of chunks retrieved from vector search.
     */
    TOP_K: 8,

    /**
     * Maximum number of chunks that can be included
     * in the final LLM context.
     */
    MAX_CONTENT_CHUNKS: 10,

    /**
     * Maximum approximate token budget for retrieved
     * repository content.
     */
    MAX_CONTENT_TOKENS: 6_000,
  },
} as const

export type AIConstants = typeof AI_CONSTANTS
