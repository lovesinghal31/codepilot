export const AIProviderName = {
  OLLAMA: "ollama" as const,
  OPENAI: "openai" as const,
  ANTHROPIC: "anthropic" as const,
}

export interface AIProviderCapabilities {
  readonly streaming: boolean
  readonly chat: boolean
  readonly embeddings: boolean
  readonly batchEmbeddings: boolean
  readonly structuredOutput: boolean
}
