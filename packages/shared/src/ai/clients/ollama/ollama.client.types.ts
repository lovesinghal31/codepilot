import type { Ollama } from "ollama"

export interface OllamaClientConfig {
  readonly host: string
}

export interface IOllamaClientOptions {
  readonly host?: string
}

/**
 * The SDK instace is intentionally exposed only through
 * the internal client contract.
 *
 * OllamaProvider is the inteded consumer.
 */
export interface OllamaSDKAccessor {
  readonly sdk: Ollama
}
