import { logger } from "@repo/shared/logger/index"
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

  public static getInstance() {
    if (!GithubPullRequestService.instance) {
      GithubPullRequestService.instance = new GithubPullRequestService()
    }
    return GithubPullRequestService.instance
  }

  public async review(dto: ReviewGithubPullRequestDto): Promise<void> {
    const github = await GithubClientFactory.create(dto.installationId)
    const files = await github.paginate(github.rest.pulls.listFiles, {
      owner: dto.owner,
      repo: dto.repo,
      pull_number: dto.pullNumber,
      per_page: 100,
    })

    const review = await this.reviewGenerator.generate(
      files.map((file) => ({
        filename: file.filename,
        patch: file.patch,
      }))
    )

    const savedReview = await this.reviewRepository.create(
      dto.pullRequestId,
      review
    )

    const githubReview = await this.publisher.publish({
      installationId: dto.installationId,
      owner: dto.owner,
      repo: dto.repo,
      pullNumber: dto.pullNumber,
      status: review.status,
      summary: review.summary,
    })

    await this.reviewRepository.attachGithubReviewId(
      savedReview.id,
      BigInt(githubReview.id)
    )
  }
}

export const githubPullRequestService = GithubPullRequestService.getInstance()
