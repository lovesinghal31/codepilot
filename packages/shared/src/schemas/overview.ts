import { z } from "zod"

export const generateRepositoryOverviewSchema = z.object({
  repositoryId: z.uuid(),
})

export type GenerateRepositoryOverviewDto = z.infer<
  typeof generateRepositoryOverviewSchema
>
