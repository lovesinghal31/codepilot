export const EMBEDDING_JOB_NAMES = {
  GENERATE_EMBEDDINGS: "embeddings.generate",
  GENERATE_CHUNKS_EMBEDDINGS: "embeddings.generate.chunks",
} as const

export type EmbeddingJobName =
  (typeof EMBEDDING_JOB_NAMES)[keyof typeof EMBEDDING_JOB_NAMES]
