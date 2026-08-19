import { AI_CONSTANTS } from "../../constants/ai.constant.js"
import { logger } from "../../../logger/index.js"

export interface RetryOptions {
  readonly maxRetries?: number
  readonly baseDelayMs?: number
  readonly shouldRetry?: (error: unknown) => boolean
  readonly signal?: AbortSignal
}

export class OllamaRetryPolicy {
  public constructor(
    private readonly defaultMaxRetries: number = AI_CONSTANTS.MAX_RETRIES,
    private readonly defaultBaseDelayMs: number = AI_CONSTANTS.RETRY_DELAY_MS
  ) {}

  public async execute<T>(
    operation: () => Promise<T>,
    options?: RetryOptions
  ): Promise<T> {
    const maxRetries = options?.maxRetries ?? this.defaultMaxRetries
    const baseDelayMs = options?.baseDelayMs ?? this.defaultBaseDelayMs
    const shouldRetry = options?.shouldRetry ?? (() => true)

    let lastError: unknown

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      this.throwIfAborted(options?.signal)

      try {
        return await operation()
      } catch (error) {
        lastError = error

        const isLastAttempt = attempt === maxRetries
        if (isLastAttempt || !shouldRetry(error)) {
          throw error
        }

        const delay = this.calculateDelay(attempt, baseDelayMs)

        logger.warn(
          {
            attempt: attempt + 1,
            maxAttempts: maxRetries + 1,
            delayMs: delay,
          },
          "Ollama request failed, retrying..."
        )

        await this.sleep(delay, options?.signal)
      }
    }

    throw lastError
  }

  private calculateDelay(attempt: number, baseDelayMs: number): number {
    const exponentialDelay = baseDelayMs * 2 ** attempt
    const jitter = Math.floor(Math.random() * baseDelayMs)
    return exponentialDelay + jitter
  }

  private async sleep(ms: number, signal?: AbortSignal): Promise<void> {
    if (signal?.aborted) {
      throw new DOMException("Operation aborted", "AbortError")
    }

    await new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(resolve, ms)
      if (!signal) return

      const onAbort = () => {
        clearTimeout(timeout)
        reject(new DOMException("Operation aborted", "AbortError"))
      }

      signal.addEventListener("abort", onAbort, { once: true })
    })
  }

  private throwIfAborted(signal?: AbortSignal): void {
    if (signal?.aborted) {
      throw new DOMException("Operation aborted", "AbortError")
    }
  }
}
