import type {
  ChatMessage,
  GenerateOptions,
} from "../../types/domain/ai/llm.types.js"

export interface ILLMProvider {
  generate(prompt: string, options?: GenerateOptions): Promise<string>
  chat(messages: ChatMessage[], options?: GenerateOptions): Promise<string>
  generateStream(
    prompt: string,
    options?: GenerateOptions
  ): AsyncGenerator<string>
}
