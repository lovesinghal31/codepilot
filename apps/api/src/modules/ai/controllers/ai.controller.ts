import type { Request, Response, NextFunction } from "express"
import { logger } from "@repo/shared/logger/index"
import {
  askRepositoryParams,
  AskRepositoryDto,
  AskRepositoryParams,
} from "../dto/ask-repository.dto.js"
import { aiModule } from "../ai.module.js"
import { ApiResponse } from "@repo/shared/types/ApiResponse"
import { RepositoryChatResponse } from "../types/rag.types.js"
import { ApiError } from "@repo/shared/types/ApiError"

export class AiController {
  async askRepository(
    req: Request<AskRepositoryParams, {}, AskRepositoryDto>,
    res: Response,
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
}

export const aiController = new AiController()
