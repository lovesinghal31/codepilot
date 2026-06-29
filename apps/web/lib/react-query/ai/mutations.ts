import { useMutation } from "@tanstack/react-query"
import { SearchService } from "@/hooks/services/search"
import { toast } from "sonner"
import { getErrorMessage } from "@/lib/error-handler"

export function useSemanticSearch() {
  return useMutation({
    mutationKey: ["semantic-search"],
    mutationFn: ({
      repositoryId,
      query,
    }: {
      repositoryId: string
      query: string
    }) => SearchService.semanticSearch(repositoryId, query),
    onError(error) {
      toast.error(getErrorMessage(error) || "Failed to perform semantic search")
    },
  })
}
