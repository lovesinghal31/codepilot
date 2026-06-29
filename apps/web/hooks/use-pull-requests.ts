// hooks/use-pull-requests.ts
import { useQuery } from "@tanstack/react-query"

import { pullRequestOptions } from "@/lib/react-query/pull-request/options"

export function usePullRequests(repositoryId?: string) {
  return useQuery({
    ...pullRequestOptions.byRepository(repositoryId ?? ""),
    enabled: !!repositoryId,
  })
}
