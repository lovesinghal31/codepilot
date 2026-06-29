import { queryOptions } from "@tanstack/react-query"
import { RepoService } from "@/hooks/services/repo"
import { queryKeys } from "../query-keys"
import { queryStaleTimes, queryPollingIntervals } from "../constants"

export const repoQueryOptions = {
  all: () =>
    queryOptions({
      queryKey: queryKeys.repository.list(),
      queryFn: RepoService.getRepositories,
      staleTime: queryStaleTimes.LONG,
    }),

  byId: (repositoryId: string) =>
    queryOptions({
      queryKey: queryKeys.repository.byId(repositoryId),
      queryFn: () => RepoService.getRepositoryById(repositoryId),
      staleTime: queryStaleTimes.MEDIUM,
    }),

  ingestionStatus: (repositoryId: string) =>
    queryOptions({
      queryKey: queryKeys.repository.ingestionStatus(repositoryId),
      queryFn: () => RepoService.getLatestIngestionStatus(repositoryId),
      refetchInterval: (query) => {
        const status = query.state.data?.repositoryStatus
        if (status === "READY" || status === "FAILED") {
          return false
        }
        return queryPollingIntervals.INGESTION_STATUS
      },
    }),

  overview: (repositoryId: string) =>
    queryOptions({
      queryKey: queryKeys.repository.overview(repositoryId),
      queryFn: () => RepoService.getRepositoryOverview(repositoryId),
      staleTime: queryStaleTimes.MEDIUM,
    }),

  health: (repositoryId: string) =>
    queryOptions({
      queryKey: queryKeys.repository.health(repositoryId),
      queryFn: () => RepoService.getRepositoryHealth(repositoryId),
      staleTime: queryStaleTimes.MEDIUM,
    }),
}
