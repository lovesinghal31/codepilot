import { Router, type Router as ExpressRouter } from "express"
import { conversationController } from "@/modules/conversation/conversation.controller.js"
import { conversationChatController } from "@/modules/conversation/conversation-chat.controller.js"
import { authMiddleware } from "@/middlewares/auth.js"
import { rateLimiter } from "@/middlewares/rate-limit.js"
import { validate } from "@/middlewares/validate.js"
import {
  createConversationSchema,
  conversationParamsSchema,
  listConversationQuerySchema,
  repositoryParamsSchema,
  updateConversationSchema,
  ListConversationQueryDto,
  CreateConversationDto,
  RepositoryParamsDto,
  ConversationParamsDto,
  UpdateConversationDto,
} from "@repo/shared/schemas/dto/conversation.dto"
import {
  ConversationMessageParamsDto,
  conversationMessagParamsSchema,
  ListMessageQueryDto,
  listMessageQuerySchema,
  SendMessageDto,
  sendMessageSchema,
} from "@repo/shared/schemas/dto/conversation-message.dto"

const router: ExpressRouter = Router()

router.post(
  "/repositories/:repositoryId/conversations",
  rateLimiter.limit({
    maxRequests: 10,
    windowSizeInSeconds: 60,
    endPointName: "/post/repositories/:repositoryId/conversations",
  }),
  authMiddleware.authenticate,
  validate<CreateConversationDto, never, RepositoryParamsDto>({
    body: createConversationSchema,
    params: repositoryParamsSchema,
  }),
  conversationController.createConversation.bind(conversationController)
)

router.get(
  "/repositories/:repositoryId/conversations",
  rateLimiter.limit({
    maxRequests: 10,
    windowSizeInSeconds: 60,
    endPointName: "/get/repositories/:repositoryId/conversations",
  }),
  authMiddleware.authenticate,
  validate<never, ListConversationQueryDto, RepositoryParamsDto>({
    query: listConversationQuerySchema,
    params: repositoryParamsSchema,
  }),
  conversationController.listConversations.bind(conversationController)
)

router.get(
  "/repositories/:repositoryId/conversations/:conversationId",
  rateLimiter.limit({
    maxRequests: 10,
    windowSizeInSeconds: 60,
    endPointName:
      "/get/repositories/:repositoryId/conversations/:conversationId",
  }),
  authMiddleware.authenticate,
  validate<never, never, ConversationParamsDto>({
    params: conversationParamsSchema,
  }),
  conversationController.getConversation.bind(conversationController)
)

router.patch(
  "/repositories/:repositoryId/conversations/:conversationId",
  rateLimiter.limit({
    maxRequests: 10,
    windowSizeInSeconds: 60,
    endPointName:
      "/patch/repositories/:repositoryId/conversations/:conversationId",
  }),
  authMiddleware.authenticate,
  validate<UpdateConversationDto, never, ConversationParamsDto>({
    body: updateConversationSchema,
    params: conversationParamsSchema,
  }),
  conversationController.renameConversation.bind(conversationController)
)

router.delete(
  "/repositories/:repositoryId/conversations/:conversationId",
  rateLimiter.limit({
    maxRequests: 10,
    windowSizeInSeconds: 60,
    endPointName:
      "/delete/repositories/:repositoryId/conversations/:conversationId",
  }),
  authMiddleware.authenticate,
  validate<never, never, ConversationParamsDto>({
    params: conversationParamsSchema,
  }),
  conversationController.deleteConversation.bind(conversationController)
)

router.post(
  "/repositories/:repositoryId/conversations/:conversationId/messages",
  rateLimiter.limit({
    maxRequests: 20,
    windowSizeInSeconds: 60,
    endPointName:
      "/post/repositories/:repositoryId/conversations/:conversationId/messages",
  }),
  authMiddleware.authenticate,
  validate<SendMessageDto, never, ConversationMessageParamsDto>({
    body: sendMessageSchema,
    params: conversationMessagParamsSchema,
  }),
  conversationChatController.streamConversation.bind(conversationChatController)
)

router.get(
  "/repositories/:repositoryId/conversations/:conversationId/messages",
  rateLimiter.limit({
    maxRequests: 20,
    windowSizeInSeconds: 60,
    endPointName:
      "/get/repositories/:repositoryId/conversations/:conversationId/messages",
  }),
  authMiddleware.authenticate,
  validate<never, ListMessageQueryDto, ConversationMessageParamsDto>({
    query: listMessageQuerySchema,
    params: conversationMessagParamsSchema,
  }),
  conversationChatController.listMessage.bind(conversationChatController)
)

export { router as conversationRouter }
