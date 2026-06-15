import { z } from "zod"

export const ollamaGenerateSchema = z.object({
  response: z.string(),
  done: z.boolean(),
  done_reason: z.string().optional(),
  context: z.array(z.number()).optional(),
})

export const ollamaEmbeddingSchema = z.object({
  embedding: z.array(z.number()),
})

export type OllamaGenerateResponse = z.infer<typeof ollamaGenerateSchema>
export type OllamaEmbeddingResponse = z.infer<typeof ollamaEmbeddingSchema>
