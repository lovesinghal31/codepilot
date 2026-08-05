import { api } from "@/lib/api/index"
import type { ApiResponse } from "@repo/shared/types/ApiResponse"
import { getErrorMessage } from "@/lib/error-handler"
import type {
  Conversation,
  ConversationList,
  ConversationMessageList,
} from "@repo/shared/types/domain/conversation/conversation.types"
import {
  ConversationParamsDto,
  CreateConversationDto,
  ListConversationQueryDto,
  RepositoryParamsDto,
  UpdateConversationDto,
} from "@repo/shared/schemas/dto/conversation.dto"
import { withQuery } from "@/lib/api/url"
import {
  ConversationMessageParamsDto,
  ListMessageQueryDto,
} from "@repo/shared/schemas/dto/conversation-message.dto"

export class ConversationService {
  private static readonly ENDPOINTS = {
    CREATE_CONVERSATION: (params: RepositoryParamsDto) =>
      `/conversations/repositories/${params.repositoryId}/conversations`,
    LIST_CONVERSATIONS: (
      params: RepositoryParamsDto,
      query: ListConversationQueryDto
    ) =>
      withQuery(
        `/conversations/repositories/${params.repositoryId}/conversations`,
        query
      ),
    GET_CONVERSATION: (params: ConversationParamsDto) =>
      `/conversations/repositories/${params.repositoryId}/conversations/${params.conversationId}`,
    RENAME_CONVERSATION: (params: ConversationParamsDto) =>
      `/conversations/repositories/${params.repositoryId}/conversations/${params.conversationId}`,
    DELETE_CONVERSATION: (params: ConversationParamsDto) =>
      `/conversations/repositories/${params.repositoryId}/conversations/${params.conversationId}`,
    LIST_CONVERSATION_MESSAGES: (
      params: ConversationMessageParamsDto,
      query: ListMessageQueryDto
    ) =>
      withQuery(
        `/conversations/repositories/${params.repositoryId}/conversations/${params.conversationId}/messages`,
        query
      ),
  }

  public static async createConversation(
    body: CreateConversationDto,
    params: RepositoryParamsDto
  ): Promise<Conversation> {
    try {
      const response = await api.post<ApiResponse<Conversation>>(
        ConversationService.ENDPOINTS.CREATE_CONVERSATION(params),
        body
      )
      const conversation = response.data.data
      if (!conversation) {
        throw new Error("Failed to create conversation")
      }
      return conversation
    } catch (error) {
      throw new Error(getErrorMessage(error))
    }
  }

  public static async listConversations(
    query: ListConversationQueryDto,
    params: RepositoryParamsDto
  ): Promise<ConversationList> {
    try {
      const response = await api.get<ApiResponse<ConversationList>>(
        ConversationService.ENDPOINTS.LIST_CONVERSATIONS(params, query)
      )
      const conversations = response.data.data
      if (!conversations) {
        throw new Error("Failed to fetch conversations")
      }
      return conversations
    } catch (error) {
      throw new Error(getErrorMessage(error))
    }
  }

  public static async getConversation(
    params: ConversationParamsDto
  ): Promise<Conversation> {
    try {
      const response = await api.get<ApiResponse<Conversation>>(
        ConversationService.ENDPOINTS.GET_CONVERSATION(params)
      )
      const conversation = response.data.data
      if (!conversation) {
        throw new Error("Failed to fetch conversation")
      }
      return conversation
    } catch (error) {
      throw new Error(getErrorMessage(error))
    }
  }

  public static async renameConversation(
    body: UpdateConversationDto,
    params: ConversationParamsDto
  ): Promise<Conversation> {
    try {
      const response = await api.patch<ApiResponse<Conversation>>(
        ConversationService.ENDPOINTS.RENAME_CONVERSATION(params),
        body
      )
      const conversation = response.data.data
      if (!conversation) {
        throw new Error("Failed to rename conversation")
      }
      return conversation
    } catch (error) {
      throw new Error(getErrorMessage(error))
    }
  }

  public static async deleteConversation(
    params: ConversationParamsDto
  ): Promise<void> {
    try {
      const response = await api.delete<ApiResponse<void>>(
        ConversationService.ENDPOINTS.DELETE_CONVERSATION(params)
      )
      const success = response.data.success
      if (!success) {
        throw new Error("Failed to delete conversation")
      }
    } catch (error) {
      throw new Error(getErrorMessage(error))
    }
  }

  public static async listConversationMessages(
    query: ListMessageQueryDto,
    params: ConversationMessageParamsDto
  ): Promise<ConversationMessageList> {
    try {
      const response = await api.get<ApiResponse<ConversationMessageList>>(
        ConversationService.ENDPOINTS.LIST_CONVERSATION_MESSAGES(params, query)
      )
      const messages = response.data.data
      if (!messages) {
        throw new Error("Failed to fetch conversation messages")
      }
      return messages
    } catch (error) {
      throw new Error(getErrorMessage(error))
    }
  }
}
