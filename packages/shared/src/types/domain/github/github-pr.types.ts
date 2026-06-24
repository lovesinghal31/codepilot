import { z } from "zod"
import { ReviewStatus } from "@repo/db"

export const reviewSeveritySchema = z.enum(["LOW", "MEDIUM", "HIGH"])

export const reviewIssueSchema = z.object({
  severity: reviewSeveritySchema,
  file: z.string(),
  description: z.string(),
  recommendation: z.string(),
})

export const pullRequestReviewSchema = z.object({
  status: z.enum(ReviewStatus),
  score: z.number().min(0).max(10),
  summary: z.string(),
  issues: z.array(reviewIssueSchema),
})

export type ReviewSeverity = z.infer<typeof reviewSeveritySchema>
export type ReviewIssue = z.infer<typeof reviewIssueSchema>
export type PullRequestReviewResult = z.infer<typeof pullRequestReviewSchema>
