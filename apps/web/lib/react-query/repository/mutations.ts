import { useMutation, useQueryClient } from "@tanstack/react-query"

import { queryKeys } from "../query-keys"

export function useRefreshRepositoryData() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ["refresh-repository-data"],

    mutationFn: async (repositoryId: string) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.repository.byId(repositoryId),
        }),

        queryClient.invalidateQueries({
          queryKey: queryKeys.repository.overview(repositoryId),
        }),

        queryClient.invalidateQueries({
          queryKey: queryKeys.repository.health(repositoryId),
        }),

        queryClient.invalidateQueries({
          queryKey: queryKeys.repository.ingestionStatus(repositoryId),
        }),

        queryClient.invalidateQueries({
          queryKey: queryKeys.pullRequest.byRepository(repositoryId),
        }),
      ])
    },
  })
}
