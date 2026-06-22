import { z } from "zod"

export const ingestGithubRepositorySchema = z.object({
  installationId: z.number().int().positive(),
  githubRepoId: z.number().int().positive(),
  owner: z.string(),
  name: z.string(),
})

export type IngestGithubRepositoryDto = z.infer<
  typeof ingestGithubRepositorySchema
>
