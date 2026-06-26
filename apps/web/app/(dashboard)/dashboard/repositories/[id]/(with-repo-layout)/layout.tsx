"use client"

import { useEffect } from "react"
import { useParams } from "next/navigation"
import { RepoService } from "@/hooks/services/repo"
import { useRepositoryStore } from "@/store/repository.store"
import { toast } from "sonner"
import { getErrorMessage } from "@/lib/error-handler"
import { RepositoryDetailSkeleton } from "../_components/repository-skeleton"
import { RepositoryErrorState } from "../_components/error-state"
import { RepositoryHeader } from "../_components/repository-header"
import { RepositoryTabNav } from "../_components/repository-tab-nav"

// ─── Layout ─────────────────────────────────────────────────────────────────────

export default function RepositoryLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const params = useParams<{ id: string }>()
  const repositoryId = params.id

  const isLoading = useRepositoryStore((s) => s.isLoading)
  const error = useRepositoryStore((s) => s.error)
  const repository = useRepositoryStore((s) => s.repository)
  const setRepositoryId = useRepositoryStore((s) => s.setRepositoryId)
  const setRepository = useRepositoryStore((s) => s.setRepository)
  const setIsLoading = useRepositoryStore((s) => s.setIsLoading)
  const setError = useRepositoryStore((s) => s.setError)
  const reset = useRepositoryStore((s) => s.reset)

  // ── Set repository ID and fetch data ────────────────────────────────────────
  useEffect(() => {
    let isMounted = true

    setRepositoryId(repositoryId)

    async function fetchRepository() {
      try {
        setIsLoading(true)
        setError(null)
        const repo = await RepoService.getRepositoryById(repositoryId)
        if (isMounted) {
          setRepository(repo)
        }
      } catch (err) {
        const message = getErrorMessage(err)
        if (isMounted) {
          setError(message)
        }
        toast.error(message)
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }
    fetchRepository()

    return () => {
      isMounted = false
      reset()
    }
  }, [
    repositoryId,
    setRepositoryId,
    setRepository,
    setIsLoading,
    setError,
    reset,
  ])

  // ── Loading / Error states ──────────────────────────────────────────────────
  if (isLoading) {
    return <RepositoryDetailSkeleton />
  }

  if (error || !repository) {
    return <RepositoryErrorState error={error} />
  }

  return (
    <div className="space-y-6">
      <RepositoryHeader />
      <RepositoryTabNav />
      {children}
    </div>
  )
}
