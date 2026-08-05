import { ConversationRole } from "@repo/db"
import { conversationMessageRepository } from "@repo/db/repository/conversation-message.repository"
import { conversationRepository } from "@repo/db/repository/conversation.repository"
import { logger } from "@repo/shared/logger/index"
import { ApiError } from "@repo/shared/types/ApiError"
import { StatusCodes } from "http-status-codes"
import { aiModule } from "@/modules/ai/ai.module.js"
import { RepositoryChatResponse } from "@repo/shared/types/domain/ai/rag.types"
import { ConversationMessageList } from "@repo/shared/types/domain/conversation/conversation.types"
import { ListMessageQueryDto } from "@repo/shared/schemas/dto/conversation-message.dto"

interface StreamConversationInput {
  repositoryId: string
  conversationId: string
  userId: string
  message: string
}

class ConversationChatService {
  private readonly HISTORY_LIMIT = 10
  private readonly conversationRepository = conversationRepository
  private readonly conversationMessageRepository = conversationMessageRepository
  private readonly aiModule = aiModule

  private async getConversationOrThrow(
    repositoryId: string,
    conversationId: string,
    userId: string
  ) {
    const conversation =
      await this.conversationRepository.findOwnedConversation(
        conversationId,
        repositoryId,
        userId
      )
    if (!conversation) {
      logger.error(
        {
          conversationId,
          repositoryId,
          userId,
        },
        "Conversation not found or user does not have access"
      )
      throw new ApiError(
        StatusCodes.NOT_FOUND,
        "Conversation not found or user does not have access"
      )
    }
    return conversation
  }

  private async saveUserMessage(conversationId: string, message: string) {
    await this.conversationMessageRepository.appendMessage({
      conversationId,
      role: ConversationRole.USER,
      content: message,
    })
  }

  private async loadConversationHistory(conversationId: string) {
    return this.conversationMessageRepository.getRecentMessages(
      conversationId,
      this.HISTORY_LIMIT
    )
  }

  private async rewriteQuery(
    history: {
      role: ConversationRole
      content: string
    }[],
    message: string
  ): Promise<string> {
    void history
    return message
  }

  private async retrieveContext(repositoryId: string, query: string) {
    return this.aiModule.retrievalService.retrieveContext({
      repositoryId,
      query,
    })
  }

  private buildPrompt(
    history: {
      role: ConversationRole
      content: string
    }[],
    retrieval: Awaited<
      ReturnType<typeof this.aiModule.retrievalService.retrieveContext>
    >,
    message: string
  ) {
    return this.aiModule.promptService.buildRepositoryPromptWithHistory(
      message,
      retrieval.context,
      retrieval.confidence,
      history
    )
  }

  private async prepareConversation(input: StreamConversationInput) {
    logger.info(
      {
        repositoryId: input.repositoryId,
        conversationId: input.conversationId,
      },
      "Preparing conversation for streaming"
    )

    await this.getConversationOrThrow(
      input.repositoryId,
      input.conversationId,
      input.userId
    )

    await this.saveUserMessage(input.conversationId, input.message)

    const history = await this.loadConversationHistory(input.conversationId)

    const rewrittenQuery = await this.rewriteQuery(history, input.message)

    const retrieval = await this.retrieveContext(
      input.repositoryId,
      rewrittenQuery
    )

    const prompt = this.buildPrompt(history, retrieval, input.message)

    logger.info(
      {
        repositoryId: input.repositoryId,
        conversationId: input.conversationId,
        retrievedChunks: retrieval.chunks.length,
        confidence: retrieval.confidence,
      },
      "Prepared conversation for streaming"
    )

    return {
      history,
      retrieval,
      prompt,
      rewrittenQuery,
    }
  }

  public async *streamConversation(
    input: StreamConversationInput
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
    const { repositoryId, conversationId } = input
    logger.info(
      {
        repositoryId,
        conversationId,
      },
      "Starting conversation streaming"
    )

    const { prompt, retrieval } = await this.prepareConversation(input)

    if (retrieval.confidence < 0.35) {
      const content =
        "I couldn't find enough evidence in this repository to answer confidently."

      await this.conversationMessageRepository.appendMessage({
        conversationId,
        role: ConversationRole.ASSISTANT,
        content,
        retrievalConfidence: retrieval.confidence,
        sources: [],
      })

      yield {
        type: "token",
        content,
      }

      yield {
        type: "done",
      }

      logger.info(
        {
          repositoryId,
          conversationId,
        },
        "Conversation streaming completed with low confidence"
      )
      return
    }

    let assistantResponse = ""

    for await (const token of this.aiModule.chatService.generateStream(
      prompt
    )) {
      assistantResponse += token

      yield {
        type: "token",
        content: token,
      }
    }

    const sources = retrieval.chunks.map((chunk) => ({
      path: chunk.path,
      symbolName: chunk.symbolName,
      startLine: chunk.startLine,
      endLine: chunk.endLine,
    }))

    await this.conversationMessageRepository.appendMessage({
      conversationId,
      role: ConversationRole.ASSISTANT,
      content: assistantResponse,
      retrievalConfidence: retrieval.confidence,
      sources,
    })

    yield {
      type: "sources",
      sources,
    }

    yield {
      type: "done",
    }

    logger.info(
      {
        repositoryId,
        conversationId,
        chunksUsed: retrieval.chunks.length,
        confidence: retrieval.confidence,
      },
      "Conversation streaming completed successfully"
    )
  }

  public async listMessages(
    repositoryId: string,
    conversationId: string,
    userId: string,
    query: ListMessageQueryDto
  ): Promise<ConversationMessageList> {
    logger.info(
      {
        repositoryId,
        conversationId,
        userId,
        query,
      },
      "Listing conversation messages"
    )

    const conversation = await this.getConversationOrThrow(
      repositoryId,
      conversationId,
      userId
    )

    const messages = await this.conversationMessageRepository.listMessages({
      conversationId: conversation.id,
      cursor: query.cursor,
      limit: query.limit,
    })

    logger.info(
      {
        repositoryId,
        conversationId,
        count: messages.items.length,
      },
      "Conversation messages listed successfully"
    )

    return messages
  }
}

export const conversationChatService = new ConversationChatService()
