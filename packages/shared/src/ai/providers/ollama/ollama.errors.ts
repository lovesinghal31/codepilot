import { ApiError } from "../../../types/ApiError.js"
import { StatusCodes } from "http-status-codes"

export class OllamaProviderError extends ApiError {
  public readonly code: string
  public readonly retryable: boolean

  public constructor(
    message: string,
    options?: {
      code?: string
      statusCode?: number
      retryable?: boolean
      cause?: unknown
    }
  ) {
    super(options?.statusCode ?? StatusCodes.INTERNAL_SERVER_ERROR, message)
    this.name = "OllamaProviderError"
    this.code = options?.code ?? "OLLAMA_PROVIDER_ERROR"
    this.retryable = options?.retryable ?? false

    if (options?.cause !== undefined) {
      this.cause = options.cause
    }
  }
}

export class OllamaTimeoutError extends OllamaProviderError {
  public constructor(timeoutMs: number, cause?: unknown) {
    super(`Ollama request timed out after ${timeoutMs}ms`, {
      code: "OLLAMA_TIMEOUT_ERROR",
      statusCode: StatusCodes.GATEWAY_TIMEOUT,
      retryable: true,
      cause,
    })

    this.name = "OllamaTimeoutError"
  }
}

export class OllamaUnavailableError extends OllamaProviderError {
  public constructor(
    message = "Ollama service is unavailable",
    cause?: unknown
  ) {
    super(message, {
      code: "OLLAMA_UNAVAILABLE_ERROR",
      statusCode: StatusCodes.SERVICE_UNAVAILABLE,
      retryable: true,
      cause,
    })

    this.name = "OllamaUnavailableError"
  }
}

export class OllamaModelError extends OllamaProviderError {
  public constructor(model: string, cause?: unknown) {
    super(`Ollama model "${model}" is not available`, {
      code: "OLLAMA_MODEL_UNAVAILABLE_ERROR",
      statusCode: StatusCodes.NOT_FOUND,
      retryable: false,
      cause,
    })

    this.name = "OllamaModelError"
  }
}

export function normalizeOllamaError(
  error: unknown,
  model?: string
): OllamaProviderError {
  if (error instanceof OllamaProviderError) {
    return error
  }

  if (error instanceof DOMException && error.name === "AbortError") {
    return new OllamaTimeoutError(0, error)
  }

  if (error instanceof TypeError) {
    return new OllamaUnavailableError(
      "Failed to communicate with Ollama",
      error
    )
  }

  const message =
    error instanceof Error ? error.message : "Unknown Ollama error"

  const normalizedMessage = message.toLowerCase()

  if (
    normalizedMessage.includes("model") &&
    (normalizedMessage.includes("not found") ||
      normalizedMessage.includes("does not exist"))
  ) {
    return new OllamaModelError(model ?? "unknown", error)
  }

  if (
    normalizedMessage.includes("connection refused") ||
    normalizedMessage.includes("connect") ||
    normalizedMessage.includes("econnrefused") ||
    normalizedMessage.includes("fetch failed")
  ) {
    return new OllamaUnavailableError(message, error)
  }

  return new OllamaProviderError(message, {
    code: "OLLAMA_REQUEST_FAILED",
    statusCode: StatusCodes.INTERNAL_SERVER_ERROR,
    retryable: false,
    cause: error,
  })
}
