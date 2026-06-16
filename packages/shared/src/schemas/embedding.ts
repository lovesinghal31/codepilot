import { z } from "zod"

export const generateEmbeddingsSchema = z.object({
  repositoryId: z.uuid(),
})

export type GenerateEmbeddingsDto = z.infer<typeof generateEmbeddingsSchema>
