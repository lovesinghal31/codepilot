import { Prisma, type PullRequest, type PullRequestReview } from "@repo/db"
import type {
  pullRequestReviewsByPullRequestIdArgs,
  pullRequestWithReviewsArgs,
} from "./pull-request.args.js"

export type PullRequestsByRepositoryIdResponse = PullRequest[]
export type PullRequestReviewByIdResponse = PullRequestReview

export type PullRequestWithReviewsResponse = Prisma.PullRequestGetPayload<
  typeof pullRequestWithReviewsArgs
>

export type PullRequestReviewsByPullRequestIdResponse =
  Prisma.PullRequestReviewGetPayload<
    typeof pullRequestReviewsByPullRequestIdArgs
  >[]
