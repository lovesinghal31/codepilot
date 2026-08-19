import type { IEmbeddingProvider } from "./embedding.interface.js"
import type { ILLMProvider } from "./llm.interface.js"
import {
  AIProviderName,
  type AIProviderCapabilities,
} from "../../types/domain/ai/provider.types.js"

export interface IAIProvider extends ILLMProvider, IEmbeddingProvider {
  readonly name: (typeof AIProviderName)[keyof typeof AIProviderName]
  readonly capabilities: AIProviderCapabilities
}
