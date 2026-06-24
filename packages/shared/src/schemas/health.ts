import { z } from "zod"

export const generateHealthSchema = z.object({
  repositoryId: z.uuid(),
  afterCommitSha: z.string().optional(),
})

export const repositoryHealthResultSchema = z.object({
  score: z.number(),
  strengths: z.array(z.string()),
  issues: z.array(z.string()),
  recommendations: z.array(z.string()),
})

export type GenerateHealthDto = z.infer<typeof generateHealthSchema>
export type RepositoryHealthResult = z.infer<
  typeof repositoryHealthResultSchema
>
