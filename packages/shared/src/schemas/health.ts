import { z } from "zod"

export const generateHealthSchema = z.object({
  repositoryId: z.uuid(),
})

export type GenerateHealthDto = z.infer<typeof generateHealthSchema>
