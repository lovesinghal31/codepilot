import type { Ollama } from "ollama"

export interface IOllamaClient {
  /**
   * Returns the configured ollama SDK instance.
   *
   * This should only be consumed by the Ollama provider layer.
   */
  readonly sdk: Ollama

  /**
   * Ollama server host.
   */
  readonly host: string
}
