import { queryOptions } from "@tanstack/react-query"
import { PullRequestService } from "@/hooks/services/pull-request"
import { queryKeys } from "../query-keys"
import { queryGcTimes, queryStaleTimes } from "../constants"

export const pullRequestOptions = {
  byRepository: (repositoryId: string) =>
    queryOptions({
      queryKey: queryKeys.pullRequest.byRepository(repositoryId),
      queryFn: () =>
        PullRequestService.getPullRequestsByRepositoryId(repositoryId),
      staleTime: queryStaleTimes.MEDIUM,
      gcTime: queryGcTimes.LONG,
    }),

  byId: (pullRequestId: string) =>
    queryOptions({
      queryKey: queryKeys.pullRequest.byId(pullRequestId),
      queryFn: () => PullRequestService.getPullRequestById(pullRequestId),
      staleTime: queryStaleTimes.MEDIUM,
      gcTime: queryGcTimes.LONG,
    }),
}

export const pullRequestReviewOptions = {
  byPullRequestId: (pullRequestId: string) =>
    queryOptions({
      queryKey: queryKeys.pullRequestReview.byPullRequest(pullRequestId),
      queryFn: () =>
        PullRequestService.getPullRequestReviewsByPullRequestId(pullRequestId),
      staleTime: queryStaleTimes.MEDIUM,
      gcTime: queryGcTimes.LONG,
    }),

  byId: (pullRequestReviewId: string) =>
    queryOptions({
      queryKey: queryKeys.pullRequestReview.byId(pullRequestReviewId),
      queryFn: () =>
        PullRequestService.getPullRequestReviewById(pullRequestReviewId),
      staleTime: queryStaleTimes.MEDIUM,
      gcTime: queryGcTimes.LONG,
    }),
}
