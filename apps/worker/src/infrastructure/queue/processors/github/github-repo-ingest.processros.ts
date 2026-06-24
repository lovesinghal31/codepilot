import { type Job, UnrecoverableError } from "bullmq"
import {
  ingestGithubRepositorySchema,
  incrementalIngestGithubRepositorySchema,
  type IngestGithubRepositoryDto,
  type IncrementalIngestGithubRepositoryDto,
} from "@repo/shared/schemas/github-repo"
import { logger } from "@repo/shared/logger/index"
import { githubRepositoryIngestionService } from "@/service/github/services/github-repository-ingestion..service.js"

export class GithubRepositoryIngestionProcessor {
  async processIngest(job: Job<IngestGithubRepositoryDto>): Promise<void> {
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

  async processIncrementalIngest(
    job: Job<IncrementalIngestGithubRepositoryDto>
  ): Promise<void> {
    try {
      const validatedData = incrementalIngestGithubRepositorySchema.parse(
        job.data
      )
      logger.info({
        installationId: validatedData.installationId,
        githubRepoId: validatedData.githubRepoId,
        owner: validatedData.owner,
        name: validatedData.name,
        jobId: job.id,
        addedFiles: validatedData.addedFilePaths.length,
        modifiedFiles: validatedData.modifiedFilePaths.length,
        removedFiles: validatedData.removedFilePaths.length,
      })
      await githubRepositoryIngestionService.incrementalIngest(validatedData)
    } catch (error) {
      logger.error(
        { jobId: job.id, error },
        "Github repository incremental ingestion processing failed"
      )
      if (error instanceof Error && error.name === "ZodError") {
        throw new UnrecoverableError(error.message)
      }
      throw error
    }
  }
}
