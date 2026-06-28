import { useCallback } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { pullRequestOptions } from "@/lib/react-query/pull-request/options"

export function usePrefetchPullRequest() {
  const queryClient = useQueryClient()

  return useCallback(
    async (pullRequestId: string) => {
      await queryClient.prefetchQuery(pullRequestOptions.byId(pullRequestId))
    },
    [queryClient]
  )
}
