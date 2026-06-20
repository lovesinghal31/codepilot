import type { Request, Response, NextFunction } from "express"
import { logger } from "@repo/shared/logger/index"
import {
  askRepositoryParams,
  AskRepositoryDto,
  AskRepositoryParams,
} from "../dto/ask-repository.dto.js"
import { aiModule } from "../ai.module.js"
import { ApiResponse } from "@repo/shared/types/ApiResponse"
import { RepositoryChatResponse } from "@repo/shared/types/domain/ai/rag.types"
import { ApiError } from "@repo/shared/types/ApiError"

export class AiController {
  async askRepository(
    req: Request<
      AskRepositoryParams,
      ApiResponse<RepositoryChatResponse>,
      AskRepositoryDto
    >,
    res: Response<ApiResponse<RepositoryChatResponse>>,
    next: NextFunction
  ): Promise<void> {
    try {
      const userId = req.user?.id
      if (!userId) {
        throw new ApiError(401, "Unauthorized")
      }
      const { repositoryId } = askRepositoryParams.parse(req.params)

      const result = await aiModule.ragService.askRepository(
        repositoryId,
        req.body.message
      )

      res
        .status(200)
        .json(
          new ApiResponse<RepositoryChatResponse>(
            true,
            "Successfully retrieved answer",
            result
          )
        )
    } catch (error) {
      logger.error(
        {
          error,
        },
        "Repository chat failed"
      )
      next(error)
    }
  }

  /**
   * streaming endpoint
   */

  async streamRepositoryChat(
    req: Request<AskRepositoryParams, never, AskRepositoryDto>,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { repositoryId } = askRepositoryParams.parse(req.params)
      /**
       * SSE headers
       */
      res.setHeader("Content-Type", "text/event-stream")
      res.setHeader("Cache-Control", "no-cache, no-transform")
      res.setHeader("Connection", "keep-alive")
      res.setHeader("X-Accel-Buffering", "no")
      res.flushHeaders()

      /**
       * helper
       */

      const sendEvent = (event: string, data: unknown) => {
        if (res.destroyed || res.writableEnded) {
          return
        }
        res.write(`event: ${event}\n`)
        res.write(`data: ${JSON.stringify(data)}\n\n`)
      }
      /**
       * heartbeat
       */
      const heartbeat = setInterval(() => {
        if (!res.destroyed) {
          res.write(": heartbeat\n\n")
        }
      }, 15_000)

      /**
       * client disconnect
       */

      let isAborted = false

      req.on("close", () => {
        isAborted = true
        clearInterval(heartbeat)
        logger.info(
          {
            repositoryId,
          },
          "Client disconnected from repository chat stream"
        )
      })

      logger.info(
        {
          repositoryId,
        },
        "Starting repository chat stream"
      )

      /**
       * stream response
       */

      for await (const event of aiModule.ragService.askRepositoryAnswer(
        repositoryId,
        req.body.message
      )) {
        if (isAborted) {
          break
        }
        switch (event.type) {
          case "token":
            sendEvent("token", { content: event.content })
            break
          case "sources":
            sendEvent("sources", { sources: event.sources })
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

      logger.info(
        {
          repositoryId,
        },
        "Repository chat stream completed"
      )
    } catch (error) {
      logger.error(
        {
          error,
        },
        "Repository chat stream failed"
      )
      /**
       * SSE - safe errors
       */
      if (!res.headersSent) {
        next(error)
        return
      }
      res.write(`event: error\n`)
      res.write(`data: ${JSON.stringify({ message: "streaming failed" })}\n\n`)
      res.end()
    }
  }
}

export const aiController = new AiController()
