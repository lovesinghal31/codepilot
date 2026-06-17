import { useCallback } from "react"
import { useRepositoryStore } from "@/store/repository.store"
import { RepoService } from "@/hooks/services/repo"
import { toast } from "sonner"
import { getErrorMessage } from "@/lib/error-handler"

export function useRepositoryActions() {
  const repositoryId = useRepositoryStore((s) => s.repositoryId)
  const setIsIngesting = useRepositoryStore((s) => s.setIsIngesting)
  const setIngestResult = useRepositoryStore((s) => s.setIngestResult)
  const setIsLatestStatusLoading = useRepositoryStore(
    (s) => s.setIsLatestStatusLoading
  )
  const setLatestIngestionStatus = useRepositoryStore(
    (s) => s.setLatestIngestionStatus
  )
  const setIsOverviewLoading = useRepositoryStore((s) => s.setIsOverviewLoading)
  const setOverview = useRepositoryStore((s) => s.setOverview)
  const setIsHealthLoading = useRepositoryStore((s) => s.setIsHealthLoading)
  const setHealth = useRepositoryStore((s) => s.setHealth)

  const handleIngestRepository = useCallback(async () => {
    if (!repositoryId) return
    try {
      setIsIngesting(true)
      const result = await RepoService.ingestRepository(repositoryId)
      setIngestResult(result)
      toast.success("Repository ingestion started successfully")
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setIsIngesting(false)
    }
  }, [repositoryId, setIsIngesting, setIngestResult])

  const handleFetchLatestStatus = useCallback(async () => {
    if (!repositoryId) return
    try {
      setIsLatestStatusLoading(true)
      const status = await RepoService.getLatestIngestionStatus(repositoryId)
      setLatestIngestionStatus(status)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setIsLatestStatusLoading(false)
    }
  }, [repositoryId, setIsLatestStatusLoading, setLatestIngestionStatus])

  const fetchOverview = useCallback(async () => {
    if (!repositoryId) return
    try {
      setIsOverviewLoading(true)
      const data = await RepoService.getRepositoryOverview(repositoryId)
      setOverview(data)
      toast.success("Repository overview fetched successfully")
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setIsOverviewLoading(false)
    }
  }, [repositoryId, setIsOverviewLoading, setOverview])

  const fetchHealth = useCallback(async () => {
    if (!repositoryId) return
    try {
      setIsHealthLoading(true)
      const data = await RepoService.getRepositoryHealth(repositoryId)
      setHealth(data)
      toast.success("Repository health fetched successfully")
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setIsHealthLoading(false)
    }
  }, [repositoryId, setIsHealthLoading, setHealth])

  return {
    handleIngestRepository,
    handleFetchLatestStatus,
    fetchOverview,
    fetchHealth,
  }
}
