import { OllamaClient } from "@repo/shared/ai/clients/ollama/ollama.client"
import { OllamaProvider } from "@repo/shared/ai/providers/ollama/ollama.provider"

const ollamaClient = new OllamaClient()

export const ollamaProvider = new OllamaProvider(ollamaClient)
