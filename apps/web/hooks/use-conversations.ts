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

export function useConversations(
  params: RepositoryParamsDto,
  query: ConversationListQuery = DEFAULT_QUERY
) {
  return useInfiniteQuery(conversationOptions.list(params, query))
}

export function useConversationById(params: ConversationParamsDto) {
  return useQuery(conversationOptions.byId(params))
}

export function useConversationMessages(
  params: ConversationMessageParamsDto,
  query: ConversationMessageListQuery = DEFAULT_MESSAGE_QUERY
) {
  return useInfiniteQuery(conversationOptions.messages(params, query))
}
