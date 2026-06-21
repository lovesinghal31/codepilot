import { type Job, UnrecoverableError } from "bullmq"
import {
  ingestGithubRepositorySchema,
  type IngestGithubRepositoryDto,
} from "@repo/shared/schemas/github-repo"
import { logger } from "@repo/shared/logger/index"
import { githubRepositoryIngestionService } from "@/service/github/services/github-repository-ingestion..service.js"

export class GithubRepositoryIngestionProcessor {
  async process(job: Job<IngestGithubRepositoryDto>): Promise<void> {
    try {
      const validatedData = ingestGithubRepositorySchema.parse(job.data)
      logger.info(
        {
          installationId: validatedData.installationId,
          githubRepoId: validatedData.githubRepoId,
          owner: validatedData.owner,
          name: validatedData.name,
          jobId: job.id,
        },
        "Processing github repository ingestion"
      )
      await githubRepositoryIngestionService.ingest(validatedData)
    } catch (error) {
      logger.error(
        { jobId: job.id, error },
        "Github repository ingestion processing failed"
      )
      if (error instanceof Error && error.name === "ZodError") {
        throw new UnrecoverableError(error.message)
      }
      throw error
    }
  }
}
