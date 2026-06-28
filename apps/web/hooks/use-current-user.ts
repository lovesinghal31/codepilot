import { useQuery } from "@tanstack/react-query"

import { authOptions } from "@/lib/react-query/auth/options"

export function useCurrentUser() {
  return useQuery(authOptions.me())
}
