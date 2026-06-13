import { type Job, UnrecoverableError } from "bullmq"
import { ingestRepositorySchema } from "@repo/shared/schemas/repository"
import { logger } from "@repo/shared/logger/index"
import { repositoryIngestionService } from "@/service/repository/repository-ingestion.service.js"

export class RepositoryIngestionProcessor {
  async process(job: Job): Promise<void> {
    try {
      const validatedData = ingestRepositorySchema.parse(job.data)
      logger.info(
        {
          repositoryId: validatedData.repositoryId,
          ingestionId: validatedData.ingestionId,
          jobId: job.id,
        },
        "Processing repository ingestion"
      )
      await repositoryIngestionService.ingest(validatedData)
    } catch (error) {
      logger.error(
        { jobId: job.id, error },
        "Repository ingestion processing failed"
      )
      if (error instanceof Error && error.name === "ZodError") {
        throw new UnrecoverableError(error.message)
      }
      throw error
    }
  }
}
