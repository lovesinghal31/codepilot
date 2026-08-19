import type {
  BatchEmbeddingResult,
  EmbeddingOptions,
  EmbeddingResult,
} from "../../types/domain/ai/embedding.types.js"

export interface IEmbeddingProvider {
  /**
   * Generate an embedding for a single text.
   */
  generateEmbedding(
    text: string,
    options?: EmbeddingOptions
  ): Promise<EmbeddingResult>

  /**
   * Generate embeddings for multiple texts.
   *
   * The returned embeddings MUST preserve the input order.
   */
  generateEmbeddings(
    texts: readonly string[],
    options?: EmbeddingOptions
  ): Promise<BatchEmbeddingResult>
}
