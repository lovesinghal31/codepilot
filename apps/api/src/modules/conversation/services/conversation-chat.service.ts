import { ConversationRole } from "@repo/db"
import { conversationMessageRepository } from "@repo/db/repository/conversation-message.repository"
import { conversationRepository } from "@repo/db/repository/conversation.repository"
import { logger } from "@repo/shared/logger/index"
import { ApiError } from "@repo/shared/types/ApiError"
import { StatusCodes } from "http-status-codes"
import { aiModule } from "@/modules/ai/ai.module.js"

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

  public async prepareConversation(input: StreamConversationInput) {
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
}

export const conversationChatService = new ConversationChatService()
