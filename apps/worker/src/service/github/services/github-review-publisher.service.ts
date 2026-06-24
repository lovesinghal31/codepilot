import type { ReviewStatus } from "@repo/db"
import { GithubClientFactory } from "../github-client.factory.js"

export class GithubReviewPublisher {
  async publish(params: {
    installationId: number
    owner: string
    repo: string
    pullNumber: number
    status: ReviewStatus
    summary: string
  }) {
    const github = await GithubClientFactory.create(params.installationId)
    const response = await github.rest.pulls.createReview({
      owner: params.owner,
      repo: params.repo,
      pull_number: params.pullNumber,
      event: params.status,
      body: params.summary,
    })
    return response.data
  }
}
