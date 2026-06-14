import { z } from "zod"

export const askRepoSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Message cannot be empty")
    .max(5000, "Message cannot exceed 5000 characters"),
})

export type AskRepoDTO = z.infer<typeof askRepoSchema>
