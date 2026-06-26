import { z } from "zod"

const repositoryParamsSchema = z.object({
  repositoryId: z.string().uuid(),
})

type RepositoryParamsDto = z.infer<typeof repositoryParamsSchema>

export { repositoryParamsSchema }
export type { RepositoryParamsDto }
