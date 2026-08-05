import { OllamaProvider } from "./providers/ollama.provider.js"
import { ChatService } from "./services/chat.service.js"
import { RetrievalService } from "./services/retrieval.service.js"
import { PromptService } from "./services/prompt.service.js"

class AiModule {
  readonly provider = new OllamaProvider()
  readonly chatService = new ChatService(this.provider)
  readonly retrievalService = new RetrievalService()
  readonly promptService = new PromptService()
}

export const aiModule = new AiModule()
