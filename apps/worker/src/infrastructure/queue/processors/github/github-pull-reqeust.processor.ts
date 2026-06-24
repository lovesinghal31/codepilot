import { type Job, UnrecoverableError } from "bullmq"
import {
  reviewGithubPullRequestSchema,
  type ReviewGithubPullRequestDto,
} from "@repo/shared/schemas/github-pr"
import { logger } from "@repo/shared/logger/index"
import { githubPullRequestService } from "@/service/github/services/github-pull-request.service.js"

export class GithubPullRequestProcessor {
  async processReview(job: Job<ReviewGithubPullRequestDto>): Promise<void> {
    try {
      const validatedData = reviewGithubPullRequestSchema.parse(job.data)
      logger.info(
        {
          installationId: validatedData.installationId,
          pullRequestId: validatedData.pullRequestId,
          repositoryId: validatedData.repositoryId,
        },
        "Processing github pull request review"
      )
      await githubPullRequestService.review(validatedData)
    } catch (error) {
      logger.error(
        { jobId: job.id, error },
        "Github pull request review processing failed"
      )
      if (error instanceof Error && error.name === "ZodError") {
        throw new UnrecoverableError(error.message)
      }
      throw error
    }
  }
}
