import type {
  ChatMessage,
  ChatOptions,
  GenerateOptions,
  GenerateResult,
  StreamChunk,
} from "../../../types/domain/ai/llm.types.js"
import type {
  BatchEmbeddingResult,
  EmbeddingOptions,
  EmbeddingResult,
} from "../../../types/domain/ai/embedding.types.js"
import type { ILLMProvider } from "../../interfaces/llm.interface.js"
import type { IEmbeddingProvider } from "../../interfaces/embedding.interface.js"
import { AI_CONSTANTS } from "../../constants/ai.constant.js"
import { ollamaConfig } from "../../config/ollama.config.js"
import type { IOllamaClient } from "../../clients/ollama/index.js"
import { logger } from "../../../logger/index.js"
import {
  normalizeOllamaError,
  OllamaProviderError,
  OllamaTimeoutError,
} from "./ollama.errors.js"
import { OllamaRetryPolicy } from "./ollama.retry.js"
import { StatusCodes } from "http-status-codes"

export class OllamaProvider implements ILLMProvider, IEmbeddingProvider {
  public readonly name = "ollama" as const

  public readonly capabilities = {
    streaming: true,
    chat: true,
    embeddings: true,
    batchEmbeddings: true,
    structuredOutput: true,
  } as const

  private readonly retryPolicy: OllamaRetryPolicy

  public constructor(
    private readonly ollamaClient: IOllamaClient,
    retryPolicy?: OllamaRetryPolicy
  ) {
    this.retryPolicy =
      retryPolicy ??
      new OllamaRetryPolicy(ollamaConfig.maxRetries, ollamaConfig.retryDelayMs)
  }

  // ---------------------------------------------------------------------------
  // GENERATION
  // ---------------------------------------------------------------------------

  public async generate(
    prompt: string,
    options?: GenerateOptions
  ): Promise<GenerateResult> {
    this.validatePrompt(prompt)

    const model = options?.model ?? ollamaConfig.chatModel

    const timeoutMs = options?.timeoutMs ?? ollamaConfig.timeoutMs

    const startedAt = Date.now()

    logger.info(
      {
        operation: "generate",
        model,
        promptLength: prompt.length,
      },
      "Ollama generation started"
    )

    try {
      const result = await this.retryPolicy.execute(
        async () => {
          return this.withTimeout(
            () =>
              this.ollamaClient.sdk.generate({
                model,
                prompt,
                stream: false,
                keep_alive: ollamaConfig.keepAlive,
                options: {
                  temperature:
                    options?.temperature ??
                    AI_CONSTANTS.CHAT_DEFAULTS.temperature,

                  top_p: options?.topP ?? AI_CONSTANTS.CHAT_DEFAULTS.topP,

                  num_predict:
                    options?.maxTokens ?? AI_CONSTANTS.CHAT_DEFAULTS.maxTokens,
                },

                ...(options?.responseSchema
                  ? {
                      format: "json",
                    }
                  : {}),
              }),
            timeoutMs,
            options?.signal
          )
        },
        {
          shouldRetry: (error) => this.isRetryableError(error),
          ...(options?.signal ? { signal: options.signal } : {}),
        }
      )

      const text =
        typeof result.response === "string" ? result.response.trim() : ""

      const durationMs = Date.now() - startedAt

      logger.info(
        {
          operation: "generate",
          model,
          durationMs,
          responseLength: text.length,
          done: result.done,
          doneReason: result.done_reason,
        },
        "Ollama generation completed"
      )

      return {
        text,
        model,
        finishReason: result.done_reason ?? undefined,
      }
    } catch (error) {
      throw this.handleError(error, {
        operation: "generate",
        model,
      })
    }
  }

  // ---------------------------------------------------------------------------
  // CHAT
  // ---------------------------------------------------------------------------

  public async chat(
    messages: readonly ChatMessage[],
    options?: ChatOptions
  ): Promise<GenerateResult> {
    this.validateMessages(messages)

    const model = options?.model ?? ollamaConfig.chatModel

    const timeoutMs = options?.timeoutMs ?? ollamaConfig.timeoutMs

    const startedAt = Date.now()

    logger.info(
      {
        operation: "chat",
        model,
        messageCount: messages.length,
        conversationId: options?.conversationId,
      },
      "Ollama chat started"
    )

    try {
      const result = await this.retryPolicy.execute(
        async () =>
          this.withTimeout(
            () =>
              this.ollamaClient.sdk.chat({
                model,
                messages: messages.map((message) => ({
                  role: message.role,
                  content: message.content,
                })),

                stream: false,

                keep_alive: ollamaConfig.keepAlive,

                options: {
                  temperature:
                    options?.temperature ??
                    AI_CONSTANTS.CHAT_DEFAULTS.temperature,

                  top_p: options?.topP ?? AI_CONSTANTS.CHAT_DEFAULTS.topP,

                  num_predict:
                    options?.maxTokens ?? AI_CONSTANTS.CHAT_DEFAULTS.maxTokens,
                },
              }),
            timeoutMs,
            options?.signal
          ),
        {
          shouldRetry: (error) => this.isRetryableError(error),
          ...(options?.signal ? { signal: options.signal } : {}),
        }
      )

      const text = result.message?.content?.trim() ?? ""

      const durationMs = Date.now() - startedAt

      logger.info(
        {
          operation: "chat",
          model,
          messageCount: messages.length,
          durationMs,
          responseLength: text.length,
          done: result.done,
          doneReason: result.done_reason,
        },
        "Ollama chat completed"
      )

      return {
        text,
        model,
        finishReason: result.done_reason ?? undefined,
      }
    } catch (error) {
      throw this.handleError(error, {
        operation: "chat",
        model,
      })
    }
  }

  // ---------------------------------------------------------------------------
  // STREAM GENERATION
  // ---------------------------------------------------------------------------

  public async *generateStream(
    prompt: string,
    options?: GenerateOptions
  ): AsyncGenerator<StreamChunk, void, unknown> {
    this.validatePrompt(prompt)

    const model = options?.model ?? ollamaConfig.chatModel

    const timeoutMs = options?.timeoutMs ?? ollamaConfig.timeoutMs

    logger.info(
      {
        operation: "generateStream",
        model,
        promptLength: prompt.length,
      },
      "Ollama generation stream started"
    )

    const controller = new AbortController()

    const cleanup = this.linkAbortSignal(options?.signal, controller)

    const timeout = setTimeout(() => controller.abort(), timeoutMs)

    try {
      const stream = await this.ollamaClient.sdk.generate({
        model,
        prompt,
        stream: true,
        keep_alive: ollamaConfig.keepAlive,

        options: {
          temperature:
            options?.temperature ?? AI_CONSTANTS.CHAT_DEFAULTS.temperature,

          top_p: options?.topP ?? AI_CONSTANTS.CHAT_DEFAULTS.topP,

          num_predict:
            options?.maxTokens ?? AI_CONSTANTS.CHAT_DEFAULTS.maxTokens,
        },
      })

      for await (const chunk of stream) {
        if (controller.signal.aborted) {
          throw new DOMException(
            "Ollama generation stream aborted",
            "AbortError"
          )
        }

        const text = chunk.response ?? ""

        if (text.length > 0) {
          yield {
            text,
            done: Boolean(chunk.done),
            finishReason: chunk.done_reason ?? undefined,
          }
        }

        if (chunk.done) {
          break
        }
      }

      logger.info(
        {
          operation: "generateStream",
          model,
        },
        "Ollama generation stream completed"
      )
    } catch (error) {
      throw this.handleError(error, {
        operation: "generateStream",
        model,
      })
    } finally {
      clearTimeout(timeout)
      cleanup()
    }
  }

  // ---------------------------------------------------------------------------
  // STREAM CHAT
  // ---------------------------------------------------------------------------

  public async *chatStream(
    messages: readonly ChatMessage[],
    options?: ChatOptions
  ): AsyncGenerator<StreamChunk, void, unknown> {
    this.validateMessages(messages)

    const model = options?.model ?? ollamaConfig.chatModel

    const timeoutMs = options?.timeoutMs ?? ollamaConfig.timeoutMs

    logger.info(
      {
        operation: "chatStream",
        model,
        messageCount: messages.length,
        conversationId: options?.conversationId,
      },
      "Ollama chat stream started"
    )

    const controller = new AbortController()

    const cleanup = this.linkAbortSignal(options?.signal, controller)

    const timeout = setTimeout(() => controller.abort(), timeoutMs)

    try {
      const stream = await this.ollamaClient.sdk.chat({
        model,

        messages: messages.map((message) => ({
          role: message.role,
          content: message.content,
        })),

        stream: true,

        keep_alive: ollamaConfig.keepAlive,

        options: {
          temperature:
            options?.temperature ?? AI_CONSTANTS.CHAT_DEFAULTS.temperature,

          top_p: options?.topP ?? AI_CONSTANTS.CHAT_DEFAULTS.topP,

          num_predict:
            options?.maxTokens ?? AI_CONSTANTS.CHAT_DEFAULTS.maxTokens,
        },
      })

      for await (const chunk of stream) {
        if (controller.signal.aborted) {
          throw new DOMException("Ollama chat stream aborted", "AbortError")
        }

        const text = chunk.message?.content ?? ""

        if (text.length > 0) {
          yield {
            text,
            done: Boolean(chunk.done),
            finishReason: chunk.done_reason ?? undefined,
          }
        }

        if (chunk.done) {
          break
        }
      }

      logger.info(
        {
          operation: "chatStream",
          model,
        },
        "Ollama chat stream completed"
      )
    } catch (error) {
      throw this.handleError(error, {
        operation: "chatStream",
        model,
      })
    } finally {
      clearTimeout(timeout)
      cleanup()
    }
  }

  // ---------------------------------------------------------------------------
  // EMBEDDINGS
  // ---------------------------------------------------------------------------

  public async generateEmbedding(
    text: string,
    options?: EmbeddingOptions
  ): Promise<EmbeddingResult> {
    this.validateEmbeddingInput(text)

    const model = options?.model ?? ollamaConfig.embeddingModel

    const timeoutMs = options?.timeoutMs ?? ollamaConfig.timeoutMs

    try {
      const result = await this.retryPolicy.execute(
        () =>
          this.withTimeout(
            () =>
              this.ollamaClient.sdk.embed({
                model,
                input: text,
                keep_alive: ollamaConfig.keepAlive,
              }),
            timeoutMs,
            options?.signal
          ),
        {
          shouldRetry: (error) => this.isRetryableError(error),
          ...(options?.signal ? { signal: options.signal } : {}),
        }
      )

      const embedding = result.embeddings[0]

      if (!embedding) {
        throw new OllamaProviderError("Ollama returned an empty embedding", {
          code: "EMPTY_EMBEDDING",
          retryable: false,
        })
      }

      this.validateEmbeddingDimension(embedding)

      return {
        embedding,
        model,
        dimensions: embedding.length,
      }
    } catch (error) {
      throw this.handleError(error, {
        operation: "generateEmbedding",
        model,
      })
    }
  }

  // ---------------------------------------------------------------------------
  // BATCH EMBEDDINGS
  // ---------------------------------------------------------------------------

  public async generateEmbeddings(
    texts: readonly string[],
    options?: EmbeddingOptions
  ): Promise<BatchEmbeddingResult> {
    if (texts.length === 0) {
      return {
        embeddings: [],
        model: options?.model ?? ollamaConfig.embeddingModel,
        dimensions: AI_CONSTANTS.EMBEDDING_DIMENSION,
      }
    }

    for (const text of texts) {
      this.validateEmbeddingInput(text)
    }

    const model = options?.model ?? ollamaConfig.embeddingModel

    const batches = this.createBatches(texts, ollamaConfig.embeddingBatchSize)

    const embeddings: number[][] = []

    for (const batch of batches) {
      const result = await this.generateEmbeddingBatch(batch, model, options)

      embeddings.push(...result)
    }

    const dimensions = embeddings[0]?.length ?? AI_CONSTANTS.EMBEDDING_DIMENSION

    return {
      embeddings,
      model,
      dimensions,
    }
  }

  // ---------------------------------------------------------------------------
  // PRIVATE METHODS
  // ---------------------------------------------------------------------------

  private async generateEmbeddingBatch(
    texts: readonly string[],
    model: string,
    options?: EmbeddingOptions
  ): Promise<number[][]> {
    const timeoutMs = options?.timeoutMs ?? ollamaConfig.timeoutMs

    try {
      const result = await this.retryPolicy.execute(
        () =>
          this.withTimeout(
            () =>
              this.ollamaClient.sdk.embed({
                model,
                input: [...texts],
                keep_alive: ollamaConfig.keepAlive,
              }),
            timeoutMs,
            options?.signal
          ),
        {
          shouldRetry: (error) => this.isRetryableError(error),
          ...(options?.signal ? { signal: options.signal } : {}),
        }
      )

      if (result.embeddings.length !== texts.length) {
        throw new OllamaProviderError(
          "Ollama returned an unexpected number of embeddings",
          {
            code: "EMBEDDING_COUNT_MISMATCH",
            retryable: false,
          }
        )
      }

      for (const embedding of result.embeddings) {
        this.validateEmbeddingDimension(embedding)
      }

      return result.embeddings
    } catch (error) {
      throw this.handleError(error, {
        operation: "generateEmbeddingBatch",
        model,
      })
    }
  }

  private async withTimeout<T>(
    operation: () => Promise<T>,
    timeoutMs: number,
    signal?: AbortSignal
  ): Promise<T> {
    if (signal?.aborted) {
      throw new DOMException("The operation was aborted", "AbortError")
    }

    let timeoutId: ReturnType<typeof setTimeout> | undefined

    const timeoutPromise = new Promise<never>((_, reject) => {
      timeoutId = setTimeout(() => {
        reject(new OllamaTimeoutError(timeoutMs))
      }, timeoutMs)
    })

    const abortPromise = signal
      ? new Promise<never>((_, reject) => {
          const onAbort = () => {
            reject(new DOMException("The operation was aborted", "AbortError"))
          }

          signal.addEventListener("abort", onAbort, { once: true })
        })
      : null

    try {
      if (abortPromise) {
        return await Promise.race([operation(), timeoutPromise, abortPromise])
      }

      return await Promise.race([operation(), timeoutPromise])
    } finally {
      if (timeoutId) {
        clearTimeout(timeoutId)
      }
    }
  }

  private linkAbortSignal(
    source: AbortSignal | undefined,
    target: AbortController
  ): () => void {
    if (!source) {
      return () => {}
    }

    const abort = () => {
      target.abort(source.reason)
    }

    if (source.aborted) {
      abort()

      return () => {}
    }

    source.addEventListener("abort", abort, { once: true })

    return () => {
      source.removeEventListener("abort", abort)
    }
  }

  private isRetryableError(error: unknown): boolean {
    if (error instanceof OllamaTimeoutError) {
      return true
    }

    if (error instanceof OllamaProviderError) {
      return error.retryable
    }

    const message = error instanceof Error ? error.message.toLowerCase() : ""

    return (
      message.includes("timeout") ||
      message.includes("timed out") ||
      message.includes("connection") ||
      message.includes("econnrefused") ||
      message.includes("fetch failed") ||
      message.includes("503") ||
      message.includes("502") ||
      message.includes("429")
    )
  }

  private handleError(
    error: unknown,
    context: {
      operation: string
      model?: string
    }
  ): OllamaProviderError {
    const normalized = normalizeOllamaError(error, context.model)

    logger.error(
      {
        operation: context.operation,
        model: context.model,
        code: normalized.code,
        retryable: normalized.retryable,
        error: {
          name: normalized.name,
          message: normalized.message,
        },
      },
      "Ollama provider operation failed"
    )

    return normalized
  }

  private validatePrompt(prompt: string): void {
    if (!prompt.trim()) {
      throw new OllamaProviderError("Prompt cannot be empty", {
        code: "INVALID_PROMPT",
        statusCode: StatusCodes.BAD_REQUEST,
        retryable: false,
      })
    }
  }

  private validateMessages(messages: readonly ChatMessage[]): void {
    if (messages.length === 0) {
      throw new OllamaProviderError("Chat messages cannot be empty", {
        code: "INVALID_MESSAGES",
        statusCode: StatusCodes.BAD_REQUEST,
        retryable: false,
      })
    }

    for (const message of messages) {
      if (!message.content.trim()) {
        throw new OllamaProviderError("Chat message content cannot be empty", {
          code: "INVALID_MESSAGE",
          statusCode: StatusCodes.BAD_REQUEST,
          retryable: false,
        })
      }
    }
  }

  private validateEmbeddingInput(text: string): void {
    if (!text.trim()) {
      throw new OllamaProviderError("Embedding input cannot be empty", {
        code: "INVALID_EMBEDDING_INPUT",
        statusCode: StatusCodes.BAD_REQUEST,
        retryable: false,
      })
    }
  }

  private validateEmbeddingDimension(embedding: readonly number[]): void {
    if (embedding.length !== AI_CONSTANTS.EMBEDDING_DIMENSION) {
      throw new OllamaProviderError(
        `Embedding dimension mismatch. Expected ${AI_CONSTANTS.EMBEDDING_DIMENSION}, received ${embedding.length}`,
        {
          code: "EMBEDDING_DIMENSION_MISMATCH",
          statusCode: StatusCodes.INTERNAL_SERVER_ERROR,
          retryable: false,
        }
      )
    }
  }

  private createBatches<T>(items: readonly T[], batchSize: number): T[][] {
    const batches: T[][] = []

    for (let index = 0; index < items.length; index += batchSize) {
      batches.push([...items].slice(index, index + batchSize))
    }

    return batches
  }
}
