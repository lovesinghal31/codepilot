import { type Job, UnrecoverableError } from "bullmq"
import {
  generateRepositoryOverviewSchema,
  type GenerateRepositoryOverviewDto,
} from "@repo/shared/schemas/overview"
import { logger } from "@repo/shared/logger/index"
import { OverviewService } from "@/service/ai/overview.service.js"
import { queueModule } from "@/internal-queue/queue.module.js"

export class OverviewProcessor {
  constructor(private readonly overviewService = new OverviewService()) {}
  async process(job: Job<GenerateRepositoryOverviewDto>): Promise<void> {
    try {
      const validatedData = generateRepositoryOverviewSchema.parse(job.data)
      logger.info(
        {
          jobId: job.id,
          repositoryId: validatedData.repositoryId,
        },
        "Starting repository overview generation"
      )
      await this.overviewService.generateOverview({
        repositoryId: validatedData.repositoryId,
      })
      await queueModule.healthProducer.generateRepositoryHealth({
        repositoryId: validatedData.repositoryId,
        afterCommitSha: validatedData.afterCommitSha,
      })
    } catch (error) {
      logger.error(
        { jobId: job.id, error },
        "Repository overview generation processing failed"
      )
      if (error instanceof Error && error.name === "ZodError") {
        throw new UnrecoverableError(error.message)
      }
      throw error
    }
  }
}
