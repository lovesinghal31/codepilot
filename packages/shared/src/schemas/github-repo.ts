import { z } from "zod"

export const ingestGithubRepositorySchema = z.object({
  installationId: z.number().int().positive(),
  githubRepoId: z.number().int().positive(),
  owner: z.string(),
  name: z.string(),
})

export const incrementalIngestGithubRepositorySchema = z.object({
  installationId: z.number().int().positive(),
  githubRepoId: z.number().int().positive(),
  owner: z.string(),
  name: z.string(),
  beforeCommitSha: z.string(),
  afterCommitSha: z.string(),
  addedFilePaths: z.array(z.string()),
  modifiedFilePaths: z.array(z.string()),
  removedFilePaths: z.array(z.string()),
})

export type IngestGithubRepositoryDto = z.infer<
  typeof ingestGithubRepositorySchema
>

export type IncrementalIngestGithubRepositoryDto = z.infer<
  typeof incrementalIngestGithubRepositorySchema
>
