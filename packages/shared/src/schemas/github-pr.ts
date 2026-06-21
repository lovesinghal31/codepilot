import { z } from "zod"

export const reviewGithubPullRequestSchema = z.object({
  pullRequestId: z.uuid(),
  installationId: z.number().int().positive(),
  repositoryId: z.uuid(),
})

export type ReviewGithubPullRequestDto = z.infer<
  typeof reviewGithubPullRequestSchema
>
