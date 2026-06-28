import { useMutation, useQueryClient } from "@tanstack/react-query"
import { UserService } from "@/hooks/services/user"
import { queryKeys } from "../query-keys"

export function useLogoutMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: UserService.logout,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.auth.all,
      })
      queryClient.removeQueries({
        queryKey: queryKeys.auth.all,
      })
      queryClient.clear()
    },
  })
}
