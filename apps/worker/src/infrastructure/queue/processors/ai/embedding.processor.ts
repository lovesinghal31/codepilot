import { type Job, UnrecoverableError } from "bullmq"
import {
  generateEmbeddingsSchema,
  type GenerateEmbeddingsDto,
} from "@repo/shared/schemas/embedding"
import { logger } from "@repo/shared/logger/index"
import { EmbeddingService } from "@/service/ai/embedding.service.js"

export class EmbeddingProcessor {
  constructor(private readonly embeddingService = new EmbeddingService()) {}
  async process(job: Job<GenerateEmbeddingsDto>): Promise<void> {
    try {
      const validatedData = generateEmbeddingsSchema.parse(job.data)
      logger.info(
        {
          jobId: job.id,
          repositoryId: validatedData.repositoryId,
          batchNumber: validatedData.batchNumber,
          chunks: validatedData.chunkIds.length,
        },
        "Starting embedding generation for batch"
      )
      await this.embeddingService.processChunks({
        repositoryId: validatedData.repositoryId,
        chunkIds: validatedData.chunkIds,
        batchNumber: validatedData.batchNumber,
      })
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
}
