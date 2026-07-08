import { conversationRepository } from "@repo/db/repository/conversation.repository"
import { logger } from "@repo/shared/logger/index"
import { ApiError } from "@repo/shared/types/ApiError"
import { StatusCodes } from "http-status-codes"
import type {
  CreateConversationDto,
  ListConversationQueryDto,
} from "@repo/shared/schemas/dto/conversation.dto"

class ConversationService {
  private readonly conversationRepository = conversationRepository

  private async ensureRepositoryOwnership(
    repositoryId: string,
    userId: string
  ) {
    const repository = await this.conversationRepository.findOwnedRepository(
      repositoryId,
      userId
    )
    if (!repository) {
      logger.error(
        {
          repositoryId,
          userId,
        },
        "User does not own the repository"
      )
      throw new ApiError(
        StatusCodes.NOT_FOUND,
        "User does not own the repository"
      )
    }
    return repository
  }

  private async ensureConversationOwnership(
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
          repositoryId,
          conversationId,
          userId,
        },
        "User does not own the conversation"
      )
      throw new ApiError(
        StatusCodes.NOT_FOUND,
        "User does not own the conversation"
      )
    }
    return conversation
  }

  public async createConversation(
    repositoryId: string,
    userId: string,
    data: CreateConversationDto
  ) {
    await this.ensureRepositoryOwnership(repositoryId, userId)
    const conversation = await this.conversationRepository.createConversation({
      repositoryId,
      userId,
      title: data.title,
    })
    logger.info(
      {
        repositoryId,
        conversationId: conversation.id,
        userId,
      },
      "Repository conversation created"
    )
    return conversation
  }

  public async listConversations(
    repositoryId: string,
    userId: string,
    query: ListConversationQueryDto
  ) {
    await this.ensureRepositoryOwnership(repositoryId, userId)

    const conversations = await this.conversationRepository.listConversations({
      repositoryId,
      userId,
      cursor: query.cursor,
      limit: query.limit,
    })
    const lastConversation = conversations.at(-1)

    const nextCursor =
      conversations.length === query.limit && lastConversation
        ? lastConversation.id
        : null

    return {
      items: conversations,
      nextCursor,
    }
  }

  public async getConversation(
    repositoryId: string,
    conversationId: string,
    userId: string
  ) {
    return this.ensureConversationOwnership(
      repositoryId,
      conversationId,
      userId
    )
  }

  public async renameConversation(
    repositoryId: string,
    conversationId: string,
    userId: string,
    title: string
  ) {
    const conversation = await this.ensureConversationOwnership(
      repositoryId,
      conversationId,
      userId
    )

    const updatedConversation =
      await this.conversationRepository.updateConversation(conversation.id, {
        title,
      })

    logger.info(
      {
        repositoryId,
        conversationId: updatedConversation.id,
        userId,
      },
      "Repository conversation renamed"
    )

    return updatedConversation
  }

  public async deleteConversation(
    repositoryId: string,
    conversationId: string,
    userId: string
  ) {
    const conversation = await this.ensureConversationOwnership(
      repositoryId,
      conversationId,
      userId
    )

    await this.conversationRepository.deleteConversation(conversation.id)

    logger.info(
      {
        repositoryId,
        conversationId: conversation.id,
        userId,
      },
      "Repository conversation deleted"
    )
  }
}

export const conversationService = new ConversationService()
