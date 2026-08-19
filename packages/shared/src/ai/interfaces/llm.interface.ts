import type {
  ChatMessage,
  ChatOptions,
  GenerateOptions,
  GenerateResult,
  StreamChunk,
} from "../../types/domain/ai/llm.types.js"

export interface ILLMProvider {
  /**
   * Generate text from a single prompt.
   */
  generate(prompt: string, options?: GenerateOptions): Promise<GenerateResult>

  /**
   * Generate a response from structured chat messages.
   */
  chat(
    messages: readonly ChatMessage[],
    options?: ChatOptions
  ): Promise<GenerateResult>

  /**
   * Stream generate text from a single prompt.
   */
  generateStream(
    prompt: string,
    options?: GenerateOptions
  ): AsyncGenerator<StreamChunk, void, unknown>

  /**
   * stream a chat completion from structured chat messages.
   */
  chatStream(
    messages: readonly ChatMessage[],
    options?: ChatOptions
  ): AsyncGenerator<StreamChunk, void, unknown>
}
