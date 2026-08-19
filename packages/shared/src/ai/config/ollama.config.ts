import { z } from "zod"
import { env } from "../../config/env.js"
import { AI_CONSTANTS } from "../constants/ai.constant.js"

const ollamaConfigSchema = z.object({
  url: z.url().refine(
    (value) => {
      try {
        const protocol = new URL(value).protocol
        return protocol === "http:" || protocol === "https:"
      } catch {
        return false
      }
    },
    {
      message: "OLLAMA_URL must be a valid URL with http or https protocol.",
    }
  ),

  chatModel: z.string().trim().min(1),
  embeddingModel: z.string().trim().min(1),
  timeoutMs: z.number().int().positive(),
  maxRetries: z.number().int().min(0),
  retryDelayMs: z.number().int().positive(),
  keepAlive: z.string().trim().min(1),
  embeddingBatchSize: z
    .number()
    .int()
    .min(1)
    .max(128),
})

export type OllamaConfigValues = z.infer<typeof ollamaConfigSchema>

export class OllamaConfig {
  private readonly values: OllamaConfigValues

  public constructor() {
    this.values = this.validate()
  }

  public get url(): string {
    return this.values.url
  }

  public get chatModel(): string {
    return this.values.chatModel
  }

  public get embeddingModel(): string {
    return this.values.embeddingModel
  }

  public get timeoutMs(): number {
    return this.values.timeoutMs
  }

  public get maxRetries(): number {
    return this.values.maxRetries
  }

  public get retryDelayMs(): number {
    return this.values.retryDelayMs
  }

  public get keepAlive(): string {
    return this.values.keepAlive
  }

  public get embeddingBatchSize(): number {
    return this.values.embeddingBatchSize
  }

  private validate(): OllamaConfigValues {
    const config = {
      url: env.OLLAMA_URL,
      chatModel: env.OLLAMA_CHAT_MODEL,
      embeddingModel: env.OLLAMA_EMBED_MODEL,
      timeoutMs: env.OLLAMA_TIMEOUT ?? AI_CONSTANTS.DEFAULT_TIMEOUT,
      maxRetries: env.OLLAMA_MAX_RETRIES ?? AI_CONSTANTS.MAX_RETRIES,
      retryDelayMs: env.OLLAMA_RETRY_DELAY ?? AI_CONSTANTS.RETRY_DELAY_MS,
      keepAlive: env.OLLAMA_KEEP_ALIVE ?? "5m",
      embeddingBatchSize: env.OLLAMA_EMBED_BATCH_SIZE ?? 32,
    }

    const result = ollamaConfigSchema.safeParse(config)

    if (!result.success) {
      const errors = result.error.issues
        .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
        .join("; ")
      throw new Error(`Invalid Ollama configuration: ${errors}`)
    }
    return result.data
  }
}

export const ollamaConfig = new OllamaConfig()