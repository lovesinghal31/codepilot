export type EmbeddingVector = number[]

export interface GenerateOptions {
  temperature?: number
  topP?: number
  maxTokens?: number
}

export interface ChatMessage {
  role: "system" | "user" | "assistant"
  content: string
}

export interface ChatCompletionResponse {
  response: string
}

export interface EmbeddingResponse {
  embedding: number[]
}
