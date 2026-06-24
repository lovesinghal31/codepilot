import { z } from "zod"

export const generateEmbeddingsSchema = z.object({
  repositoryId: z.uuid(),
})

export const generateChunksEmbeddingsSchema = z.object({
  repositoryId: z.uuid(),
  afterCommitSha: z.string(),
  chunkIds: z.array(z.string()),
})

export type GenerateEmbeddingsDto = z.infer<typeof generateEmbeddingsSchema>

export type GenerateChunksEmbeddingsDto = z.infer<
  typeof generateChunksEmbeddingsSchema
>
