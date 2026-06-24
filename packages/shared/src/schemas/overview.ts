import { z } from "zod"

export const generateRepositoryOverviewSchema = z.object({
  repositoryId: z.uuid(),
  afterCommitSha: z.string().optional(),
})

export type GenerateRepositoryOverviewDto = z.infer<
  typeof generateRepositoryOverviewSchema
>
