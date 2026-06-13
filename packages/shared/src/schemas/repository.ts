import { z } from "zod"

export const ingestRepositorySchema = z.object({
  repositoryId: z.string().uuid(),
  ingestionId: z.string().uuid(),
})

export type IngestRepositoryDto = z.infer<typeof ingestRepositorySchema>
