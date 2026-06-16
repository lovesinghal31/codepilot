import { z } from "zod"

export const semanticSearchSchema = z.object({
  query: z.string().min(2).max(500),
})

export const semanticSearchParamsSchema = z.object({
  repositoryId: z.uuid(),
})

export type SemanticSearchDto = z.infer<typeof semanticSearchSchema>
export type SemanticSearchParamsDto = z.infer<typeof semanticSearchParamsSchema>
