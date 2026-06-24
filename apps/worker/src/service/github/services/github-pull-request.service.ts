import { logger } from "@repo/shared/logger/index"
import { ReviewGithubPullRequestDto } from "@repo/shared/schemas/github-pr"

export class GithubPullRequestService {
  private static instance: GithubPullRequestService
  private constructor() {}

  public static getInstance() {
    if (!GithubPullRequestService.instance) {
      GithubPullRequestService.instance = new GithubPullRequestService()
    }
    return GithubPullRequestService.instance
  }

  public async review(dto: ReviewGithubPullRequestDto): Promise<void> {
    logger.info({ dto }, "Reviewing GitHub pull request")
  }
}

export const githubPullRequestService = GithubPullRequestService.getInstance()
