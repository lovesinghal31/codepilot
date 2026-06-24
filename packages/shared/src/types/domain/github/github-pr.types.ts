import type { ReviewStatus } from "@repo/db"

export interface PullRequestReviewResult {
  status: ReviewStatus
  summary: string
}
