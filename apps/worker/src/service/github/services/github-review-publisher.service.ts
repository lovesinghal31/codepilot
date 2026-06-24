import type { ReviewStatus } from "@repo/db"
import { GithubClientFactory } from "../github-client.factory.js"
import { PullRequestReviewResult } from "@repo/shared/types/domain/github/github-pr.types"

export class GithubReviewPublisher {
  async publish(params: {
    installationId: number
    owner: string
    repo: string
    pullNumber: number
    review: PullRequestReviewResult
  }) {
    const github = await GithubClientFactory.create(params.installationId)
    const response = await github.rest.pulls.createReview({
      owner: params.owner,
      repo: params.repo,
      pull_number: params.pullNumber,
      event: this.mapReviewEvent(params.review.status),
      body: this.formatReview(params.review),
    })
    return response.data
  }

  private mapReviewEvent(status: "APPROVE" | "COMMENT" | "REQUEST_CHANGES") {
    switch (status) {
      case "APPROVE":
        return "APPROVE"
      case "REQUEST_CHANGES":
        return "REQUEST_CHANGES"
      default:
        return "COMMENT"
    }
  }

  private formatReview(review: PullRequestReviewResult): string {
    const issues =
      review.issues.length === 0
        ? "No issues found."
        : review.issues
            .map(
              (issue) => `
### ${issue.severity}

**File:** ${issue.file}

${issue.description}

**Recommendation**

${issue.recommendation}
`
            )
            .join("\n")

    return `
# CodePilot Review

Score: ${review.score}/10

## Summary

${review.summary}

## Findings

${issues}
`
  }
}
