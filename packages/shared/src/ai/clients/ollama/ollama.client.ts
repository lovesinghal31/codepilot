import { Ollama } from "ollama"
import { ollamaConfig } from "../../config/ollama.config.js"
import { logger } from "../../../logger/index.js"

export class OllamaClient {
  public readonly sdk: Ollama
  public readonly host: string

  public constructor() {
    this.host = ollamaConfig.url

    this.sdk = new Ollama({
      host: this.host,
    })

    logger.info(
      {
        provider: "ollama",
        host: this.host,
        chatModel: ollamaConfig.chatModel,
        embeddingModel: ollamaConfig.embeddingModel,
      },
      "Ollama SDK client initialized"
    )
  }
}
