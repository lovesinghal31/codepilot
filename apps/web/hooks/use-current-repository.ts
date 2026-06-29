import { useQuery } from "@tanstack/react-query"
import { useParams } from "next/navigation"

import { repoQueryOptions } from "@/lib/react-query/repository/options"

export function useCurrentRepository() {
  const { id } = useParams<{ id: string }>()

  return useQuery(repoQueryOptions.byId(id))
}
