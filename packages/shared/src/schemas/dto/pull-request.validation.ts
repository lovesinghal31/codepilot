import { z } from "zod"

const repositoryParamsSchema = z.object({
  repositoryId: z.string().uuid(),
})

const pullRequestParamsSchema = z.object({
  pullRequestId: z.string().uuid(),
})

const pullRequestReviewParamsSchema = z.object({
  pullRequestReviewId: z.string().uuid(),
})

type RepositoryParamsDto = z.infer<typeof repositoryParamsSchema>
type PullRequestParamsDto = z.infer<typeof pullRequestParamsSchema>
type PullRequestReviewParamsDto = z.infer<typeof pullRequestReviewParamsSchema>

export { repositoryParamsSchema, pullRequestParamsSchema, pullRequestReviewParamsSchema }
export type { RepositoryParamsDto, PullRequestParamsDto, PullRequestReviewParamsDto }
