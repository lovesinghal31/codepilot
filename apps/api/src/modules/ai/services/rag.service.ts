import { logger } from "@repo/shared/logger/index"
import type { RepositoryChatResponse } from "@repo/shared/types/domain/ai/rag.types"
import { RetrievalService } from "./retrieval.service.js"
import { PromptService } from "./prompt.service.js"
import { ChatService } from "./chat.service.js"

export class RagService {
  constructor(
    private readonly retrievalService = new RetrievalService(),
    private readonly promptService = new PromptService(),
    private readonly chatService: ChatService
  ) {}

  async askRepository(
    repositoryId: string,
    message: string
  ): Promise<RepositoryChatResponse> {
    logger.info(
      {
        repositoryId,
      },
      "Starting repository chat"
    )

    /**
     * retrieve context
     */

    const retrieval = await this.retrievalService.retrieveContext({
      repositoryId,
      query: message,
    })

    /**
     * no context found
     */

    if (!retrieval.chunks.length) {
      return {
        answer:
          "I couldn't find any relevant information in the repository to answer your question.",
        sources: [],
      }
    }

    /**
     * build prompt
     */

    const prompt = this.promptService.buildRepositoryPrompt(
      message,
      retrieval.context,
      retrieval.confidence
    )

    if (retrieval.confidence < 0.35) {
      return {
        answer:
          "I couldn't find enough evidence in this repository to answer confidently.",
        sources: [],
      }
    }

    /**
     * ask model
     */

    const answer = await this.chatService.generate(prompt)

    logger.info(
      {
        repositoryId,
        chunksUsed: retrieval.chunks.length,
      },
      "Repository chat completed"
    )

    return {
      answer,
      sources: retrieval.chunks.map((chunk) => ({
        path: chunk.path,
        symbolName: chunk.symbolName,
        startLine: chunk.startLine,
        endLine: chunk.endLine,
      })),
    }
  }

  async *askRepositoryAnswer(
    repositoryId: string,
    message: string
  ): AsyncGenerator<
    | {
        type: "token"
        content: string
      }
    | {
        type: "sources"
        sources: RepositoryChatResponse["sources"]
      }
    | {
        type: "done"
      }
  > {
    logger.info(
      {
        repositoryId,
      },
      "Starting streamed repository chat"
    )
    /**
     * retrieval
     */
    const retrieval = await this.retrievalService.retrieveContext({
      repositoryId,
      query: message,
    })

    /**
     * weak evidence
     */

    if (retrieval.confidence < 0.35) {
      yield {
        type: "token",
        content:
          "I couldn't find enough evidence in this repository to answer confidently.",
      }
      yield {
        type: "done",
      }
      return
    }

    /**
     * prompt
     */

    const prompt = this.promptService.buildRepositoryPrompt(
      message,
      retrieval.context,
      retrieval.confidence
    )

    /**
     * stream model response
     */

    for await (const token of this.chatService.generateStream(prompt)) {
      yield {
        type: "token",
        content: token,
      }
    }

    /**
     * sources event
     */

    yield {
      type: "sources",
      sources: retrieval.chunks.map((chunk) => ({
        path: chunk.path,
        symbolName: chunk.symbolName,
        startLine: chunk.startLine,
        endLine: chunk.endLine,
      })),
    }
    yield {
      type: "done",
    }

    logger.info(
      {
        repositoryId,
        chunksUsed: retrieval.chunks.length,
      },
      "Streamed repository chat completed"
    )
  }
}
