import { useInfiniteQuery } from "@tanstack/react-query"
import { conversationOptions } from "@/lib/react-query/conversation/options"
import type {
  ListConversationQueryDto,
  RepositoryParamsDto,
} from "@repo/shared/schemas/dto/conversation.dto"

const DEFAULT_QUERY = {
  limit: 20,
} satisfies Omit<ListConversationQueryDto, "cursor">

type ConversationListQuery = Omit<ListConversationQueryDto, "cursor">

export function useConversations(
  params: RepositoryParamsDto,
  query: ConversationListQuery = DEFAULT_QUERY
) {
  return useInfiniteQuery(conversationOptions.list(params, query))
}
