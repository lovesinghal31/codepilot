import type { Request, Response, NextFunction } from "express"
import {
  semanticSearchParamsSchema,
  type SemanticSearchDto,
  type SemanticSearchParamsDto,
} from "@repo/shared/schemas/semantic-search"
import { logger } from "@repo/shared/logger/index"
import { semanticSearchService } from "../search/sematic-search.service.js"
import { ApiError } from "@repo/shared/types/ApiError"
import { ApiResponse } from "@repo/shared/types/ApiResponse"
import { SemanticSearchResponse } from "@repo/shared/types/domain/ai/semantic-search"
import { StatusCodes } from "http-status-codes"

export class SemanticSearchController {
  private readonly semanticSearchService = semanticSearchService

  async search(
    req: Request<
      SemanticSearchParamsDto,
      ApiResponse<SemanticSearchResponse>,
      SemanticSearchDto
    >,
    res: Response<ApiResponse<SemanticSearchResponse>>,
    next: NextFunction
  ): Promise<void> {
    try {
      const userId = req.user?.id
      if (!userId) {
        throw new ApiError(StatusCodes.UNAUTHORIZED, "Unauthorized")
      }
      const { repositoryId } = semanticSearchParamsSchema.parse(req.params)
      const { query } = req.body
      const results = await this.semanticSearchService.search(
        repositoryId,
        query
      )
      res.status(StatusCodes.OK).json(
        new ApiResponse<SemanticSearchResponse>(
          true,
          "Semantic search results retrieved successfully",
          {
            query,
            results,
          }
        )
      )
    } catch (error) {
      logger.error({ error }, "Semantic search failed")
      next(error)
    }
  }
}

export const semanticSearchController = new SemanticSearchController()
