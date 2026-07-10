import { mutationOptions, type QueryClient } from "@tanstack/react-query"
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
        queryClient.setQueriesData<ConversationList>(
          {
            queryKey: repositoryQueryKey,
          },
          (oldData) => {
            if (!oldData) return oldData
            const exists = oldData.items.some(
              (item) => item.id === conversation.id
            )
            if (exists) return oldData
            return {
              ...oldData,
              items: [conversation, ...oldData.items],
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
        queryClient.setQueriesData<ConversationList>(
          {
            queryKey: repositoryQueryKey,
          },
          (oldData) => {
            if (!oldData) return oldData
            return {
              ...oldData,
              items: oldData.items.map((item) =>
                item.id === conversation.id ? conversation : item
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
        queryClient.setQueriesData<ConversationList>(
          {
            queryKey: repositoryQueryKey,
          },
          (oldData) => {
            if (!oldData) return oldData
            return {
              ...oldData,
              items: oldData.items.filter(
                (item) => item.id !== params.conversationId
              ),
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
