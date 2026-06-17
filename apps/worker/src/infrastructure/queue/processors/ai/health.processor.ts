import { type Job, UnrecoverableError } from "bullmq"
import {
  generateHealthSchema,
  type GenerateHealthDto,
} from "@repo/shared/schemas/health"
import { logger } from "@repo/shared/logger/index"
import { HealthService } from "@/service/ai/health.service.js"

export class HealthProcessor {
  constructor(private readonly healthService = new HealthService()) {}
  async process(job: Job<GenerateHealthDto>): Promise<void> {
    try {
      const validatedData = generateHealthSchema.parse(job.data)
      logger.info(
        {
          jobId: job.id,
          repositoryId: validatedData.repositoryId,
        },
        "Starting repository health generation"
      )
      await this.healthService.generateHealth({
        repositoryId: validatedData.repositoryId,
      })
    } catch (error) {
      logger.error(
        { jobId: job.id, error },
        "Repository health generation processing failed"
      )
      if (error instanceof Error && error.name === "ZodError") {
        throw new UnrecoverableError(error.message)
      }
      throw error
    }
  }
}
