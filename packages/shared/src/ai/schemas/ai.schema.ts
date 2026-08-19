import { z } from "zod"
import { ChatRole } from "../../types/domain/ai/llm.types.js"

export const generateOptionsSchema = z.object({
  temperature: z.number().min(0).max(2).optional(),
  topP: z.number().gt(0).lte(1).optional(),
  maxTokens: z.number().int().positive().optional(),
  model: z.string().trim().min(1).optional(),
  timeoutMs: z.number().int().positive().optional(),
  responseSchema: z.custom<z.ZodType>().optional(),
})

export const chatMessageSchema = z.object({
  role: z.enum(ChatRole),
  content: z.string().min(1),
})

export const chatMessagesSchema = z.array(chatMessageSchema).min(1)

export const embeddingOptionsSchema = z.object({
  model: z.string().trim().min(1).optional(),
  timeoutMs: z.number().int().positive().optional(),
})

export const embeddingInputSchema = z.string().trim().min(1)

export const embeddingBatchInputSchema = z.array(embeddingInputSchema).min(1)
