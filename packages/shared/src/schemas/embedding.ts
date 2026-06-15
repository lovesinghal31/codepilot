import { z } from "zod"

export const generateEmbeddingsSchema = z.object({
  repositoryId: z.uuid(),
  chunkIds: z.array(z.uuid()).min(1),
  batchNumber: z.number().int().min(0),
})

export type GenerateEmbeddingsDto = z.infer<typeof generateEmbeddingsSchema>
