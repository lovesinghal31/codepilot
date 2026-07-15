import {
  ConversationMessageParamsDto,
  ListMessageQueryDto,
} from "@repo/shared/schemas/dto/conversation-message.dto"
import {
  ConversationParamsDto,
  ListConversationQueryDto,
  RepositoryParamsDto,
} from "@repo/shared/schemas/dto/conversation.dto"

export const queryKeys = {
  auth: {
    all: ["auth"] as const,
    me: () => [...queryKeys.auth.all, "me"] as const,
  },

  github: {
    all: ["github"] as const,
    verifyInstallation: (installationId: number) =>
      [...queryKeys.github.all, "installation", installationId] as const,
  },

  repository: {
    all: ["repositories"] as const,
    list: () => [...queryKeys.repository.all, "list"] as const,
    byId: (repositoryId: string) =>
      [...queryKeys.repository.all, repositoryId] as const,
    overview: (repositoryId: string) =>
      [...queryKeys.repository.byId(repositoryId), "overview"] as const,
    health: (repositoryId: string) =>
      [...queryKeys.repository.byId(repositoryId), "health"] as const,
    ingestionStatus: (repositoryId: string) =>
      [...queryKeys.repository.byId(repositoryId), "ingestion-status"] as const,
  },

  pullRequest: {
    all: ["pull-requests"] as const,
    byRepository: (repositoryId: string) =>
      [...queryKeys.pullRequest.all, "repository", repositoryId] as const,
    byId: (pullRequestId: string) =>
      [...queryKeys.pullRequest.all, pullRequestId] as const,
  },

  pullRequestReview: {
    all: ["pull-request-reviews"] as const,
    byPullRequest: (pullRequestId: string) =>
      [
        ...queryKeys.pullRequestReview.all,
        "pull-request",
        pullRequestId,
      ] as const,
    byId: (pullRequestReviewId: string) =>
      [...queryKeys.pullRequestReview.all, pullRequestReviewId] as const,
  },

  ai: {
    all: ["ai"] as const,
    semanticSearch: (repositoryId: string, query: string) =>
      [...queryKeys.ai.all, "semantic-search", repositoryId, query] as const,
    repositoryChat: (repositoryId: string) =>
      [...queryKeys.ai.all, "repository-chat", repositoryId] as const,
  },

  conversation: {
    all: ["conversations"] as const,
    byRepository: (repositoryId: string) =>
      [...queryKeys.conversation.all, "repository", repositoryId] as const,
    list: (
      params: RepositoryParamsDto,
      query: Omit<ListConversationQueryDto, "cursor">
    ) =>
      [
        ...queryKeys.conversation.byRepository(params.repositoryId),
        "list",
        query,
      ] as const,
    byId: (params: ConversationParamsDto) =>
      [
        ...queryKeys.conversation.byRepository(params.repositoryId),
        params.conversationId,
      ] as const,
    messages: (
      params: ConversationMessageParamsDto,
      query: Omit<ListMessageQueryDto, "cursor">
    ) => [...queryKeys.conversation.byId(params), "messages", query] as const,
    mutations: {
      all: ["conversations", "mutations"] as const,
      create: () =>
        [...queryKeys.conversation.mutations.all, "create"] as const,
      rename: () =>
        [...queryKeys.conversation.mutations.all, "rename"] as const,
      delete: () =>
        [...queryKeys.conversation.mutations.all, "delete"] as const,
    },
  },
} as const
