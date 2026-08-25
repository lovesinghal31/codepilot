import type { GenerateOptions } from "@repo/shared/types/domain/ai/llm.types"
import type { ILLMProvider } from "@repo/shared/ai/interfaces/llm.interface"
import { ApiError } from "@repo/shared/types/ApiError"
import { logger } from "@repo/shared/logger/index"
import { StatusCodes } from "http-status-codes"

export class ChatService {
  constructor(private readonly provider: ILLMProvider) {}

  async generate(prompt: string, options?: GenerateOptions): Promise<string> {
    const cleanPrompt = prompt.trim()
    if (!cleanPrompt) {
      logger.error("Cannot generate response for empty prompt")
      throw new ApiError(StatusCodes.BAD_REQUEST, "Prompt cannot be empty")
    }
    logger.info(
      { prompt: cleanPrompt.slice(0, 50) },
      "Generating response for prompt"
    )
    const response = await this.provider.generate(cleanPrompt, {
      temperature: 0.1,
      topP: 0.8,
      maxTokens: 1000,
      ...options,
    })
    return response.text
  }

  async *generateStream(prompt: string): AsyncGenerator<string> {
    const cleanPrompt = prompt.trim()
    if (!cleanPrompt) {
      logger.error("Cannot generate response for empty prompt")
      throw new ApiError(StatusCodes.BAD_REQUEST, "Prompt cannot be empty")
    }
    logger.info(
      { prompt: cleanPrompt.slice(0, 50) },
      "Generating streaming response for prompt"
    )
    for await (const chunk of this.provider.generateStream(cleanPrompt)) {
      yield chunk.text
    }
  }
}
