import {
  ollamaEmbeddingSchema,
  OllamaGenerateResponse,
} from "@repo/shared/ai/schemas/ollama.schema"
import { GenerateOptions } from "@repo/shared/ai/types/ai.types"
import { env } from "@repo/shared/config/env"
import { logger } from "@repo/shared/logger/index"
import { z } from "zod"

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

  async generate(
    prompt: string,
    options?: GenerateOptions & {
      model?: string
      timeoutMs?: number
    }
  ): Promise<string> {
    const controller = new AbortController()

    const timeout = setTimeout(() => {
      controller.abort()
    }, options?.timeoutMs ?? 100_000) // 100 seconds

    try {
      logger.info(
        {
          model: options?.model ?? env.OLLAMA_CHAT_MODEL,
          promptLength: prompt.length,
          maxTokens: options?.maxTokens ?? 1000,
        },
        "OllamaProvider: Starting generation"
      )
      const response = await fetch(`${this.baseUrl}/api/generate`, {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: options?.model ?? env.OLLAMA_CHAT_MODEL,
          prompt,
          stream: false,
          options: {
            temperature: options?.temperature ?? 0,
            num_predict: options?.maxTokens ?? 1000,
          },
        }),
      })

      if (!response.ok) {
        const error = await response.text()
        logger.error(
          {
            status: response.status,
            error,
          },
          "OllamaProvider: Failed to fetch generation"
        )
        throw new Error(
          `Failed to generate text: ${response.status} - ${error}`
        )
      }

      const data = (await response.json()) as OllamaGenerateResponse

      logger.info(
        {
          done: data.done,
          responseLength: data.response?.length,
        },
        "OllamaProvider: Generation completed"
      )

      return data.response.trim() ?? ""
    } catch (error) {
      logger.error(
        {
          error:
            error instanceof Error
              ? {
                  name: error.name,
                  message: error.message,
                  stack: error.stack,
                }
              : error,
        },
        "OllamaProvider: Error during generation"
      )

      throw error
    } finally {
      clearTimeout(timeout)
    }
  }

  public async generateStructured<T>(
    prompt: string,
    schema: z.ZodType<T>,
    options?: GenerateOptions & {
      model?: string
      timeoutMs?: number
    }
  ): Promise<T> {
    const response = await this.generate(prompt, options)
    const parsed = this.extractJson(response)
    try {
      return schema.parse(parsed)
    } catch (error) {
      logger.error(
        {
          response,
          error,
        },
        "OllamaProvider: Failed to parse structured response"
      )
      throw new Error("Failed to parse structured response")
    }
  }

  private extractJson(response: string): unknown {
    const cleaned = response
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/, "")
      .trim()
    try {
      return JSON.parse(cleaned)
    } catch (error) {
      logger.error(
        {
          response,
        },
        "Failed to parse JSON response"
      )
      throw new Error("Invalid JSON returned by model")
    }
  }
}
