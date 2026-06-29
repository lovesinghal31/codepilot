import { useQuery } from "@tanstack/react-query"
import { repoQueryOptions } from "@/lib/react-query/repository/options"

export function useRepositories() {
  return useQuery(repoQueryOptions.all())
}
