import { AI_CONSTANTS } from "@repo/shared/ai/constants/ai.constant"
import { ollamaEmbeddingSchema } from "@repo/shared/ai/schemas/ollama.schema"
import { env } from "@repo/shared/config/env"
import { logger } from "@repo/shared/logger/index"

export class OllamaProvider {
  private readonly baseUrl = env.OLLAMA_URL

  async generateEmbedding(text: string): Promise<number[]> {
    const controller = new AbortController()

    const timeout = setTimeout(() => {
      controller.abort()
    }, 30000)

    try {
      const response = await fetch(`${this.baseUrl}/api/embeddings`, {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: env.OLLAMA_EMBED_MODEL,
          prompt: text,
        }),
      })
      if (!response.ok) {
        logger.error(
          {
            status: response.status,
            statusText: response.statusText,
            error: await response.text(),
          },
          "OllamaProvider: Failed to fetch embedding"
        )
        throw new Error("Failed to generate embedding")
      }
      const json = await response.json()
      logger.debug(
        "OllamaProvider: Successfully fetched embedding, parsing response"
      )
      const result = ollamaEmbeddingSchema.parse(json)
      logger.debug("OllamaProvider: Successfully parsed embedding response")
      return result.embedding
    } finally {
      clearTimeout(timeout)
    }
  }
}
