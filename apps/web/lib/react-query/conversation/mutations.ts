import {
  mutationOptions,
  type InfiniteData,
  type QueryClient,
} from "@tanstack/react-query"
import { ConversationService } from "@/hooks/services/conversation"
import { queryKeys } from "../query-keys"
import type { ConversationList } from "@repo/shared/types/domain/conversation/conversation.types"
import type {
  ConversationParamsDto,
  CreateConversationDto,
  RepositoryParamsDto,
  UpdateConversationDto,
} from "@repo/shared/schemas/dto/conversation.dto"

interface CreateConversationMutationInput {
  body: CreateConversationDto
  params: RepositoryParamsDto
}

interface RenameConversationMutationInput {
  body: UpdateConversationDto
  params: ConversationParamsDto
}

interface DeleteConversationMutationInput {
  params: ConversationParamsDto
}

export const conversationMutations = {
  create: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: queryKeys.conversation.mutations.create(),
      mutationFn: ({ body, params }: CreateConversationMutationInput) =>
        ConversationService.createConversation(body, params),
      onSuccess: async (conversation, { params }) => {
        const repositoryQueryKey = queryKeys.conversation.byRepository(
          params.repositoryId
        )
        queryClient.setQueryData(
          queryKeys.conversation.byId({
            repositoryId: params.repositoryId,
            conversationId: conversation.id,
          }),
          conversation
        )
        queryClient.setQueriesData<InfiniteData<ConversationList>>(
          {
            queryKey: repositoryQueryKey,
          },
          (oldData) => {
            if (!oldData?.pages) return oldData
            const firstPage = oldData.pages[0]
            if (!firstPage) return oldData
            const exists = firstPage.items.some(
              (item) => item.id === conversation.id
            )
            if (exists) return oldData
            return {
              ...oldData,
              pages: oldData.pages.map((page, index) =>
                index === 0
                  ? { ...page, items: [conversation, ...page.items] }
                  : page
              ),
            }
          }
        )
        await queryClient.invalidateQueries({
          queryKey: repositoryQueryKey,
        })
      },
      onError: async (error, { params }) => {
        console.error(
          { error, repositoryId: params.repositoryId },
          "Error creating conversation"
        )
      },
    }),

  rename: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: queryKeys.conversation.mutations.rename(),
      mutationFn: ({ body, params }: RenameConversationMutationInput) =>
        ConversationService.renameConversation(body, params),
      onSuccess: async (conversation, { params }) => {
        const repositoryQueryKey = queryKeys.conversation.byRepository(
          params.repositoryId
        )
        queryClient.setQueryData(
          queryKeys.conversation.byId(params),
          conversation
        )
        queryClient.setQueriesData<InfiniteData<ConversationList>>(
          {
            queryKey: repositoryQueryKey,
          },
          (oldData) => {
            if (!oldData?.pages) return oldData
            return {
              ...oldData,
              pages: oldData.pages.map((page) => ({
                ...page,
                items: page.items.map((item) =>
                  item.id === conversation.id ? conversation : item
                ),
              })),
            }
          }
        )
        await queryClient.invalidateQueries({
          queryKey: repositoryQueryKey,
        })
      },
      onError: async (error, { params }) => {
        console.error(
          {
            error,
            repositoryId: params.repositoryId,
            conversationId: params.conversationId,
          },
          "Error renaming conversation"
        )
      },
    }),

  delete: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: queryKeys.conversation.mutations.delete(),
      mutationFn: ({ params }: DeleteConversationMutationInput) =>
        ConversationService.deleteConversation(params),
      onSuccess: async (_, { params }) => {
        const repositoryQueryKey = queryKeys.conversation.byRepository(
          params.repositoryId
        )
        queryClient.setQueriesData<InfiniteData<ConversationList>>(
          {
            queryKey: repositoryQueryKey,
          },
          (oldData) => {
            if (!oldData?.pages) return oldData
            return {
              ...oldData,
              pages: oldData.pages.map((page) => ({
                ...page,
                items: page.items.filter(
                  (item) => item.id !== params.conversationId
                ),
              })),
            }
          }
        )
        queryClient.removeQueries({
          queryKey: queryKeys.conversation.byId(params),
        })
        await queryClient.invalidateQueries({
          queryKey: repositoryQueryKey,
        })
      },
      onError: async (error, { params }) => {
        console.error(
          {
            error,
            repositoryId: params.repositoryId,
            conversationId: params.conversationId,
          },
          "Error deleting conversation"
        )
      },
    }),
} as const
