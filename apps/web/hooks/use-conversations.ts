import { useInfiniteQuery, useQuery } from "@tanstack/react-query"
import { conversationOptions } from "@/lib/react-query/conversation/options"
import type {
  ConversationParamsDto,
  ListConversationQueryDto,
  RepositoryParamsDto,
} from "@repo/shared/schemas/dto/conversation.dto"
import type {
  ConversationMessageParamsDto,
  ListMessageQueryDto,
} from "@repo/shared/schemas/dto/conversation-message.dto"

const DEFAULT_QUERY = {
  limit: 20,
} satisfies Omit<ListConversationQueryDto, "cursor">

const DEFAULT_MESSAGE_QUERY = {
  limit: 20,
} satisfies Omit<ListMessageQueryDto, "cursor">

type ConversationListQuery = Omit<ListConversationQueryDto, "cursor">
type ConversationMessageListQuery = Omit<ListMessageQueryDto, "cursor">

/**
 * Fetches conversations with infinite pagination.
 *
 * @param params - Repository parameters used to scope the conversation list
 * @param query - Optional filters and pagination settings for the conversation list
 * @returns The infinite query result for the conversation list
 */
export function useConversations(
  params: RepositoryParamsDto,
  query: ConversationListQuery = DEFAULT_QUERY
) {
  return useInfiniteQuery(conversationOptions.list(params, query))
}

/**
 * Fetches a conversation by its identifier.
 *
 * @param params - Parameters identifying the conversation
 * @returns The conversation query result
 */
export function useConversationById(params: ConversationParamsDto) {
  return useQuery(conversationOptions.byId(params))
}

/**
 * Fetches paginated messages for a conversation.
 *
 * @param params - Parameters identifying the conversation
 * @param query - Optional message list query parameters
 * @returns The infinite query result for the conversation's messages
 */
export function useConversationMessages(
  params: ConversationMessageParamsDto,
  query: ConversationMessageListQuery = DEFAULT_MESSAGE_QUERY
) {
  return useInfiniteQuery(conversationOptions.messages(params, query))
}
