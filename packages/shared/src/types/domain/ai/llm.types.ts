export interface GenerateOptions {
  temperature?: number
  topP?: number
  maxTokens?: number
}

export interface ChatMessage {
  role: "system" | "user" | "assistant"
  content: string
}
