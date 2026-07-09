import type { Request, Response, NextFunction } from "express"
import { StatusCodes } from "http-status-codes"
import { conversationService } from "./services/conversation.service.js"
import type {
  ConversationParamsDto,
  CreateConversationDto,
  ListConversationQueryDto,
  RepositoryParamsDto,
  UpdateConversationDto,
} from "@repo/shared/schemas/dto/conversation.dto"
import { ApiResponse } from "@repo/shared/types/ApiResponse"
import type {
  Conversation,
  ConversationList,
} from "@repo/shared/types/domain/conversation/conversation.types"
import { ApiError } from "@repo/shared/types/ApiError"
import { validated } from "@/utils/validated-request.js"

class ConversationController {
  private readonly conversationService = conversationService

  public async createConversation(
    req: Request,
    res: Response<ApiResponse<Conversation>>,
    next: NextFunction
  ): Promise<void> {
    try {
      const userId = req.user?.id
      if (!userId) {
        throw new ApiError(StatusCodes.UNAUTHORIZED, "User not authenticated")
      }

      const v = validated<CreateConversationDto, never, RepositoryParamsDto>(
        req
      )

      const conversation = await this.conversationService.createConversation(
        v.params.repositoryId,
        userId,
        v.body
      )

      res
        .status(StatusCodes.CREATED)
        .json(
          new ApiResponse<Conversation>(
            true,
            "Conversation created successfully",
            conversation
          )
        )
    } catch (error) {
      next(error)
    }
  }

  public async listConversations(
    req: Request,
    res: Response<ApiResponse<ConversationList>>,
    next: NextFunction
  ): Promise<void> {
    try {
      const userId = req.user?.id
      if (!userId) {
        throw new ApiError(StatusCodes.UNAUTHORIZED, "User not authenticated")
      }

      const v = validated<never, ListConversationQueryDto, RepositoryParamsDto>(
        req
      )

      const conversations = await this.conversationService.listConversations(
        v.params.repositoryId,
        userId,
        v.query
      )

      res
        .status(StatusCodes.OK)
        .json(
          new ApiResponse<ConversationList>(
            true,
            "Conversations retrieved successfully",
            conversations
          )
        )
    } catch (error) {
      next(error)
    }
  }

  public async getConversation(
    req: Request,
    res: Response<ApiResponse<Conversation>>,
    next: NextFunction
  ): Promise<void> {
    try {
      const userId = req.user?.id
      if (!userId) {
        throw new ApiError(StatusCodes.UNAUTHORIZED, "User not authenticated")
      }

      const v = validated<never, never, ConversationParamsDto>(req)

      const conversation = await this.conversationService.getConversation(
        v.params.repositoryId,
        v.params.conversationId,
        userId
      )

      res
        .status(StatusCodes.OK)
        .json(
          new ApiResponse<Conversation>(
            true,
            "Conversation retrieved successfully",
            conversation
          )
        )
    } catch (error) {
      next(error)
    }
  }

  public async renameConversation(
    req: Request,
    res: Response<ApiResponse<Conversation>>,
    next: NextFunction
  ): Promise<void> {
    try {
      const userId = req.user?.id
      if (!userId) {
        throw new ApiError(StatusCodes.UNAUTHORIZED, "User not authenticated")
      }

      const v = validated<UpdateConversationDto, never, ConversationParamsDto>(
        req
      )

      const conversation = await this.conversationService.renameConversation(
        v.params.repositoryId,
        v.params.conversationId,
        userId,
        v.body.title
      )

      res
        .status(StatusCodes.OK)
        .json(
          new ApiResponse<Conversation>(
            true,
            "Conversation renamed successfully",
            conversation
          )
        )
    } catch (error) {
      next(error)
    }
  }

  public async deleteConversation(
    req: Request,
    res: Response<ApiResponse>,
    next: NextFunction
  ): Promise<void> {
    try {
      const userId = req.user?.id
      if (!userId) {
        throw new ApiError(StatusCodes.UNAUTHORIZED, "User not authenticated")
      }

      const v = validated<never, never, ConversationParamsDto>(req)

      await this.conversationService.deleteConversation(
        v.params.repositoryId,
        v.params.conversationId,
        userId
      )

      res
        .status(StatusCodes.OK)
        .json(new ApiResponse(true, "Conversation deleted successfully"))
    } catch (error) {
      next(error)
    }
  }
}

export const conversationController = new ConversationController()
