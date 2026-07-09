import { z } from "zod"

const sendMessageSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Message cannot be empty")
    .max(5000, "Message cannot exceed 5000 characters"),
})

const conversationMessagParamsSchema = z.object({
  repositoryId: z.uuid(),
  conversationId: z.uuid(),
})

const listMessageQuerySchema = z.object({
  cursor: z.uuid().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

type SendMessageDto = z.infer<typeof sendMessageSchema>
type ConversationMessageParamsDto = z.infer<
  typeof conversationMessagParamsSchema
>
type ListMessageQueryDto = z.infer<typeof listMessageQuerySchema>

export {
  sendMessageSchema,
  conversationMessagParamsSchema,
  listMessageQuerySchema,
}

export type {
  SendMessageDto,
  ConversationMessageParamsDto,
  ListMessageQueryDto,
}
