import { z } from "zod"

const connectRepositorySchema = z.object({
  githubRepoId: z.number().int().positive(),
})

const repositoryParamsSchema = z.object({
  repositoryId: z.string().uuid(),
})

type ConnectRepositoryDto = z.infer<typeof connectRepositorySchema>
type RepositoryParamsDto = z.infer<typeof repositoryParamsSchema>

export { connectRepositorySchema, repositoryParamsSchema }
export type { ConnectRepositoryDto, RepositoryParamsDto }
