import { z } from "zod"

export const reviewGithubPullRequestSchema = z.object({
  installationId: z.number().int().positive(),
  owner: z.string(),
  repo: z.string(),
  pullNumber: z.number().int().positive(),
  pullRequestId: z.uuid(),
})

export type ReviewGithubPullRequestDto = z.infer<
  typeof reviewGithubPullRequestSchema
>
