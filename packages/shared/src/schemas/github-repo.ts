import { z } from "zod"

export const ingestGithubRepositorySchema = z.object({
  installationId: z.number().int().positive(),
  githubRepoId: z.number().int().positive(),
  owner: z.string(),
  name: z.string(),
})

export const syncGithubRepositorySchema = z.object({
  installationId: z.number().int().positive(),
  repositoryId: z.uuid(),
})

export type IngestGithubRepositoryDto = z.infer<
  typeof ingestGithubRepositorySchema
>

export type SyncGithubRepositoryDto = z.infer<typeof syncGithubRepositorySchema>
