import { type Job, UnrecoverableError } from "bullmq"
import {
  generateEmbeddingsSchema,
  generateChunksEmbeddingsSchema,
  type GenerateEmbeddingsDto,
  type GenerateChunksEmbeddingsDto,
} from "@repo/shared/schemas/embedding"
import { logger } from "@repo/shared/logger/index"
import { EmbeddingService } from "@/service/ai/embedding.service.js"

export class EmbeddingProcessor {
  constructor(private readonly embeddingService = new EmbeddingService()) {}

  async processRepository(job: Job<GenerateEmbeddingsDto>): Promise<void> {
    try {
      const validatedData = generateEmbeddingsSchema.parse(job.data)
      logger.info(
        {
          jobId: job.id,
          repositoryId: validatedData.repositoryId,
        },
        "Starting embedding generation for batch"
      )
      await this.embeddingService.processRepository({
        repositoryId: validatedData.repositoryId,
      })

      logger.info(
        {
          repositoryId: validatedData.repositoryId,
        },
        "Repository embedding generation completed successfully"
      )
    } catch (error) {
      logger.error(
        { jobId: job.id, error },
        "Embedding generation processing failed"
      )
      if (error instanceof Error && error.name === "ZodError") {
        throw new UnrecoverableError(error.message)
      }
      throw error
    }
  }

  async processChunkIds(job: Job<GenerateChunksEmbeddingsDto>): Promise<void> {
    try {
      const validatedData = generateChunksEmbeddingsSchema.parse(job.data)
      logger.info(
        {
          jobId: job.id,
          repositoryId: validatedData.repositoryId,
          chunks: validatedData.chunkIds.length,
        },
        "Starting embedding generation for chunk IDs"
      )
      await this.embeddingService.processChunkIds({
        repositoryId: validatedData.repositoryId,
        chunkIds: validatedData.chunkIds,
        afterCommitSha: validatedData.afterCommitSha,
      })
      logger.info(
        {
          repositoryId: validatedData.repositoryId,
          chunks: validatedData.chunkIds.length,
        },
        "Repository embedding generation for chunk IDs completed successfully"
      )
    } catch (error) {
      logger.error(
        {
          jobId: job.id,
        },
        " Embedding generation for chunk IDs processing failed"
      )
      if (error instanceof Error && error.name === "ZodError") {
        throw new UnrecoverableError(error.message)
      }
      throw error
    }
  }
}
