export interface EmbeddingOptions {
  /**
   * Optional model override.
   *
   * Provider decides whether model override is supported.
   */
  readonly model?: string

  /**
   * Optional request timeout.
   */
  readonly timeoutMs?: number

  /**
   * Optional abort signal to cancel the request.
   *
   * Note: If the request is aborted, the provider may
   * still return a partial response.
   */
  readonly signal?: AbortSignal
}

export interface EmbeddingResult {
  readonly embedding: number[]

  /**
   * Provider/model used to generate the embedding.
   */
  readonly model: string

  /**
   * Number of dimensions in the resulting vector.
   */
  readonly dimensions: number
}

export interface BatchEmbeddingResult {
  /**
   * Embeddings are returned in exactly the same order
   * as the input texts.
   */
  readonly embeddings: number[][]
  readonly model: string
  readonly dimensions: number
}
