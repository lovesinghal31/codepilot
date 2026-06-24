import { logger } from "@repo/shared/logger/index"
import { env } from "@repo/shared/config/env"
import { ReviewGithubPullRequestDto } from "@repo/shared/schemas/github-pr"

import { PullRequestReviewRepository } from "../repository/pull-reqeust-review.repository.js"
import { PullRequestReviewGenerator } from "./github-pull-request-review-generator.service.js"
import { GithubReviewPublisher } from "./github-review-publisher.service.js"
import { GithubClientFactory } from "../github-client.factory.js"

export class GithubPullRequestService {
  private static instance: GithubPullRequestService

  private readonly reviewRepository = new PullRequestReviewRepository()

  private readonly reviewGenerator = new PullRequestReviewGenerator()

  private readonly publisher = new GithubReviewPublisher()

  private constructor() {}

  public static getInstance(): GithubPullRequestService {
    if (!this.instance) {
      this.instance = new GithubPullRequestService()
    }

    return this.instance
  }

  public async review(dto: ReviewGithubPullRequestDto): Promise<void> {
    logger.info(
      {
        installationId: dto.installationId,
        pullRequestId: dto.pullRequestId,
        pullNumber: dto.pullNumber,
      },
      "Processing github pull request review"
    )

    try {
      const github = await GithubClientFactory.create(dto.installationId)

      const files = await github.paginate(github.rest.pulls.listFiles, {
        owner: dto.owner,
        repo: dto.repo,
        pull_number: dto.pullNumber,
        per_page: 100,
      })

      logger.info(
        {
          pullRequestId: dto.pullRequestId,
          files: files.length,
        },
        "Fetched pull request files"
      )

      if (files.length === 0) {
        logger.warn(
          {
            pullRequestId: dto.pullRequestId,
          },
          "No files found in pull request"
        )

        return
      }

      const review = await this.reviewGenerator.generate(
        files.map((file) => ({
          filename: file.filename,
          patch: file.patch,
        }))
      )

      const savedReview = await this.reviewRepository.create({
        pullRequestId: dto.pullRequestId,
        review,
        model: env.OLLAMA_OVERVIEW_MODEL,
      })

      logger.info(
        {
          reviewId: savedReview.id,
          pullRequestId: dto.pullRequestId,
        },
        "Pull request review saved"
      )

      try {
        const githubReview = await this.publisher.publish({
          installationId: dto.installationId,
          owner: dto.owner,
          repo: dto.repo,
          pullNumber: dto.pullNumber,
          review,
        })

        await this.reviewRepository.attachGithubReviewId(
          savedReview.id,
          BigInt(githubReview.id)
        )

        logger.info(
          {
            reviewId: savedReview.id,
            githubReviewId: githubReview.id,
            pullRequestId: dto.pullRequestId,
          },
          "Review published to github"
        )
      } catch (error) {
        logger.error(
          {
            reviewId: savedReview.id,
            pullRequestId: dto.pullRequestId,
            error,
          },
          "Failed to publish review to github"
        )
      }

      logger.info(
        {
          pullRequestId: dto.pullRequestId,
        },
        "Github pull request review completed"
      )
    } catch (error) {
      logger.error(
        {
          installationId: dto.installationId,
          pullRequestId: dto.pullRequestId,
          error,
        },
        "Github pull request review failed"
      )

      throw error
    }
  }
}

export const githubPullRequestService = GithubPullRequestService.getInstance()
