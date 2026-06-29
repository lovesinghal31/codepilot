import { queryOptions } from "@tanstack/react-query"
import { UserService } from "@/hooks/services/user"
import { queryKeys } from "../query-keys"
import { queryStaleTimes, queryGcTimes } from "../constants"

export const authOptions = {
  me: () =>
    queryOptions({
      queryKey: queryKeys.auth.me(),
      queryFn: UserService.me,
      staleTime: queryStaleTimes.LONG,
      gcTime: queryGcTimes.LONG,
      retry: false,
    }),
}
