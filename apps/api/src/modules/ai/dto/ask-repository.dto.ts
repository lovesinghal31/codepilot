import { z } from "zod"

export const askRepositorySchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Message is required")
    .max(5000, "Message must be at most 5000 characters"),
})

export const askRepositoryParams = z.object({
  repositoryId: z.uuid(),
})

export type AskRepositoryDto = z.infer<typeof askRepositorySchema>
export type AskRepositoryParams = z.infer<typeof askRepositoryParams>
