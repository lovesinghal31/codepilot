import { Prisma } from "@repo/db"

export const pullRequestWithReviewsArgs = {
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
} as const satisfies Prisma.PullRequestDefaultArgs

export const pullRequestReviewsByPullRequestIdArgs = {
  select: {
    id: true,
    createdAt: true,
    generatedAt: true,
    updatedAt: true,
    githubReviewId: true,
    model: true,
    pullRequestId: true,
  },
} as const satisfies Prisma.PullRequestReviewDefaultArgs
