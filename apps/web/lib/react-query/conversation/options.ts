import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query"
import { ConversationService } from "@/hooks/services/conversation"
import { queryKeys } from "../query-keys"
import { queryGcTimes, queryStaleTimes } from "../constants"
import type {
  ConversationMessageParamsDto,
  ListMessageQueryDto,
} from "@repo/shared/schemas/dto/conversation-message.dto"
import type {
  ConversationParamsDto,
  ListConversationQueryDto,
  RepositoryParamsDto,
} from "@repo/shared/schemas/dto/conversation.dto"

export const conversationOptions = {
  list: (
    params: RepositoryParamsDto,
    query: Omit<ListConversationQueryDto, "cursor">
  ) =>
    infiniteQueryOptions({
      queryKey: queryKeys.conversation.list(params, query),
      queryFn: ({ pageParam }) =>
        ConversationService.listConversations(
          {
            ...query,
            cursor: pageParam,
          },
          params
        ),
      initialPageParam: undefined as string | undefined,
      getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
      staleTime: queryStaleTimes.MEDIUM,
      gcTime: queryGcTimes.MEDIUM,
    }),

  byId: (params: ConversationParamsDto) =>
    queryOptions({
      queryKey: queryKeys.conversation.byId(params),
      queryFn: () => ConversationService.getConversation(params),
      staleTime: queryStaleTimes.MEDIUM,
      gcTime: queryGcTimes.LONG,
    }),

  messages: (
    params: ConversationMessageParamsDto,
    query: Omit<ListMessageQueryDto, "cursor">
  ) =>
    infiniteQueryOptions({
      queryKey: queryKeys.conversation.messages(params, query),
      queryFn: ({ pageParam }) =>
        ConversationService.listConversationMessages(
          {
            ...query,
            cursor: pageParam,
          },
          params
        ),
      initialPageParam: undefined as string | undefined,
      getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
      staleTime: queryStaleTimes.MEDIUM,
      gcTime: queryGcTimes.LONG,
    }),
}
