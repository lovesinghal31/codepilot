import { Prisma, type PullRequest, type PullRequestReview } from "@repo/db"

export type PullRequestsByRepositoryIdResponse = PullRequest[]
export type PullRequestReviewByIdResponse = PullRequestReview

const pullRequestWithReviewsArgs = {
  include: {
    reviews: {
      orderBy: {
        createdAt: "desc",
      },
      take: 5,
    },
    repository: {
      select: {
        userId: true,
      },
    },
  },
} satisfies Prisma.PullRequestDefaultArgs

export type PullRequestWithReviewsResponse = Prisma.PullRequestGetPayload<
  typeof pullRequestWithReviewsArgs
>

const pullRequestReviewsByPullRequestIdArgs = {
  select: {
    id: true,
    createdAt: true,
    generatedAt: true,
    updatedAt: true,
    githubReviewId: true,
    model: true,
    pullRequestId: true,
  },
} satisfies Prisma.PullRequestReviewDefaultArgs

export type PullRequestReviewsByPullRequestIdResponse =
  Prisma.PullRequestReviewGetPayload<
    typeof pullRequestReviewsByPullRequestIdArgs
  >[]
