import { AI_CONSTANTS } from "@repo/shared/ai/constants/ai.constant"
import type {
  ChatMessage,
  GenerateOptions,
} from "@repo/shared/types/domain/ai/llm.types"
import type { IEmbeddingProvider } from "@repo/shared/ai/interfaces/embedding.interface"
import type { ILLMProvider } from "@repo/shared/ai/interfaces/llm.interface"
import {
  ollamaEmbeddingSchema,
  ollamaGenerateSchema,
} from "@repo/shared/ai/schemas/ollama.schema"
import { logger } from "@repo/shared/logger/index"
import { env } from "@repo/shared/config/env"
import { ApiError } from "@repo/shared/types/ApiError"

export class OllamaProvider implements ILLMProvider, IEmbeddingProvider {
  private readonly baseUrl = env.OLLAMA_URL
  private readonly timeout = Number(
    env.OLLAMA_TIMEOUT ?? AI_CONSTANTS.DEFAULT_TIMEOUT
  )

  private async fetchWithRetry<T>(
    url: string,
    options: RequestInit,
    schema: {
      parse: (data: unknown) => T
    }
  ): Promise<T> {
    logger.debug({ url }, "OllamaProvider: Fetching with retry")
    let lastError: unknown

    for (let attempt = 1; attempt <= AI_CONSTANTS.MAX_RETRIES; attempt++) {
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), this.timeout)

      try {
        logger.debug({ attempt }, "OllamaProvider: Attempting fetch")
        const response = await fetch(url, {
          ...options,
          signal: controller.signal,
          headers: {
            "Content-Type": "application/json",
            ...(options.headers ?? {}),
          },
        })
        clearTimeout(timeout)
        if (!response.ok) {
          logger.error(
            { status: response.status, statusText: response.statusText },
            "OllamaProvider: Fetch failed"
          )
          throw new ApiError(
            response.status,
            `Ollama API error: ${response.status}`
          )
        }
        logger.debug("OllamaProvider: Fetch successful, parsing response")
        const json = await response.json()
        return schema.parse(json)
      } catch (error) {
        clearTimeout(timeout)
        lastError = error
        const isLastAttempt = attempt === AI_CONSTANTS.MAX_RETRIES
        if (isLastAttempt) {
          throw new ApiError(
            500,
            `Ollama request failed after retries: ${
              error instanceof Error ? error.message : "Unknown error"
            }`
          )
        }
        await this.sleep(AI_CONSTANTS.RETRY_DELAY_MS * attempt)
      }
    }
    throw lastError
  }

  async generateEmbedding(text: string): Promise<number[]> {
    const result = await this.fetchWithRetry(
      `${this.baseUrl}/api/embeddings`,
      {
        method: "POST",
        body: JSON.stringify({
          model: env.OLLAMA_EMBED_MODEL,
          prompt: text,
        }),
      },
      ollamaEmbeddingSchema
    )
    return result.embedding
  }

  async generate(prompt: string, options?: GenerateOptions): Promise<string> {
    const result = await this.fetchWithRetry(
      `${this.baseUrl}/api/generate`,
      {
        method: "POST",
        body: JSON.stringify({
          model: env.OLLAMA_CHAT_MODEL,
          prompt,
          stream: false,
          options: {
            temperature: options?.temperature ?? 0.1,
            top_p: options?.topP ?? 0.8,
            max_tokens: options?.maxTokens ?? 1000,
          },
        }),
      },
      ollamaGenerateSchema
    )
    if (!result.done) {
      logger.warn(
        {
          done: result.done,
          doneReason: result.done_reason,
        },
        "OllamaProvider: Generate response not completed"
      )
    }
    logger.debug(
      {
        doneReason: result.done_reason,
      },
      "OllamaProvider: Generate response parsing completed"
    )
    return result.response.trim()
  }

  async chat(
    messages: ChatMessage[],
    options?: GenerateOptions
  ): Promise<string> {
    const prompt = messages
      .map((message) => `${message.role.toUpperCase()}:\n${message.content}`)
      .join("\n\n")
    return this.generate(prompt, options)
  }

  async *generateStream(
    prompt: string,
    options?: GenerateOptions
  ): AsyncGenerator<string> {
    const response = await fetch(`${this.baseUrl}/api/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: env.OLLAMA_CHAT_MODEL,
        prompt,
        stream: true,
        options: {
          temperature: options?.temperature ?? 0.1,
          num_predict: options?.maxTokens ?? 1000,
        },
      }),
    })

    if (!response.ok) {
      const error = await response.text()
      logger.error(
        { status: response.status, statusText: response.statusText, error },
        "OllamaProvider: Stream fetch failed"
      )
      throw new ApiError(response.status, `Ollama API stream error: ${error}`)
    }

    if (!response.body) {
      logger.error("OllamaProvider: Stream fetch failed - No response body")
      throw new ApiError(500, "Ollama API stream error: No response body")
    }

    const reader = response.body.getReader()

    const decoder = new TextDecoder()
    let buffer = ""

    while (true) {
      const { done, value } = await reader.read()
      if (done) {
        break
      }
      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split("\n")
      buffer = lines.pop() ?? ""
      for (const line of lines) {
        if (!line.trim()) {
          continue
        }
        try {
          const parsed = JSON.parse(line)
          if (parsed.response) {
            yield parsed.response
          }
          if (parsed.done) {
            return
          }
        } catch (error) {
          /**
           * ignore malformed chunks
           */
          logger.warn(
            { line, error },
            "OllamaProvider: Failed to parse stream chunk"
          )
        }
      }
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms))
  }
}
