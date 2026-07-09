import type { NextFunction, Request, Response } from "express"
import { StatusCodes } from "http-status-codes"
import { ApiError } from "@repo/shared/types/ApiError"
import { logger } from "@repo/shared/logger/index"
import { conversationChatService } from "./services/conversation-chat.service.js"
import type {
  SendMessageDto,
  ConversationMessageParamsDto,
  ListMessageQueryDto,
} from "@repo/shared/schemas/dto/conversation-message.dto"
import { validated } from "@/utils/validated-request.js"
import { ApiResponse } from "@repo/shared/types/ApiResponse"
import { ConversationMessageList } from "@repo/shared/types/domain/conversation/conversation.types"

class ConversationChatController {
  private readonly conversationChatService = conversationChatService

  public async streamConversation(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const userId = req.user?.id
      if (!userId) {
        throw new ApiError(StatusCodes.UNAUTHORIZED, "User not authenticated")
      }

      const v = validated<SendMessageDto, never, ConversationMessageParamsDto>(
        req
      )

      res.setHeader("Content-Type", "text/event-stream")
      res.setHeader("Cache-Control", "no-cache, no-transform")
      res.setHeader("Connection", "keep-alive")
      res.setHeader("X-Accel-Buffering", "no")
      res.flushHeaders()

      const sendEvent = (event: string, data: unknown) => {
        if (res.destroyed || res.writableEnded) {
          return
        }
        res.write(`event: ${event}\n`)
        res.write(`data: ${JSON.stringify(data)}\n\n`)
      }

      const heartbeat = setInterval(() => {
        if (!res.destroyed) {
          res.write(": heartbeat\n\n")
        }
      }, 15_000)

      let aborted = false

      req.on("close", () => {
        aborted = true
        clearInterval(heartbeat)
        logger.info(
          {
            repositoryId: req.params.repositoryId,
            conversationId: req.params.conversationId,
          },
          "Conversation stream disconnected"
        )
      })

      for await (const event of this.conversationChatService.streamConversation(
        {
          repositoryId: v.params.repositoryId,
          conversationId: v.params.conversationId,
          userId,
          message: v.body.message,
        }
      )) {
        if (aborted) {
          break
        }

        switch (event.type) {
          case "token":
            sendEvent("token", {
              content: event.content,
            })
            break

          case "sources":
            sendEvent("sources", {
              sources: event.sources,
            })
            break

          case "done":
            sendEvent("done", {})
            break
        }
      }

      clearInterval(heartbeat)

      if (!res.writableEnded) {
        res.end()
      }
    } catch (error) {
      logger.error({ error }, "Conversation stream failed")

      if (!res.headersSent) {
        next(error)
        return
      }

      res.write("event: error\n")
      res.write(
        `data: ${JSON.stringify({
          message: "Streaming failed",
        })}\n\n`
      )

      res.end()
    }
  }

  public async listMessage(
    req: Request,
    res: Response<ApiResponse<ConversationMessageList>>,
    next: NextFunction
  ): Promise<void> {
    try {
      const userId = req.user?.id
      if (!userId) {
        throw new ApiError(StatusCodes.UNAUTHORIZED, "User not authenticated")
      }

      const v = validated<
        never,
        ListMessageQueryDto,
        ConversationMessageParamsDto
      >(req)

      const messages = await this.conversationChatService.listMessages(
        v.params.repositoryId,
        v.params.conversationId,
        userId,
        v.query
      )

      res
        .status(StatusCodes.OK)
        .json(
          new ApiResponse<ConversationMessageList>(
            true,
            "Conversation messages retrieved successfully",
            messages
          )
        )
    } catch (error) {
      next(error)
    }
  }
}

export const conversationChatController = new ConversationChatController()
