import { z } from "zod"

const repositoryParamsSchema = z.object({
  repositoryId: z.uuid(),
})

const conversationParamsSchema = z.object({
  repositoryId: z.uuid(),
  conversationId: z.uuid(),
})

const createConversationSchema = z.object({
  title: z.string().trim().min(1).max(100).optional(),
})

const updateConversationSchema = z.object({
  title: z.string().trim().min(1).max(100),
})

const listConversationQuerySchema = z.object({
  cursor: z.uuid().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
})

type RepositoryParamsDto = z.infer<typeof repositoryParamsSchema>
type ConversationParamsDto = z.infer<typeof conversationParamsSchema>
type CreateConversationDto = z.infer<typeof createConversationSchema>
type UpdateConversationDto = z.infer<typeof updateConversationSchema>
type ListConversationQueryDto = z.infer<typeof listConversationQuerySchema>

export {
  repositoryParamsSchema,
  conversationParamsSchema,
  createConversationSchema,
  updateConversationSchema,
  listConversationQuerySchema,
}

export type {
  RepositoryParamsDto,
  ConversationParamsDto,
  CreateConversationDto,
  UpdateConversationDto,
  ListConversationQueryDto,
}
