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

  semanticSearch: {
    all: ["semantic-search"] as const,
    repository: (repositoryId: string, query: string) =>
      [...queryKeys.semanticSearch.all, repositoryId, query] as const,
  },

  ai: {
    all: ["ai"] as const,
    repositoryChat: (repositoryId: string) =>
      [...queryKeys.ai.all, "repository", repositoryId] as const,
  },
} as const
