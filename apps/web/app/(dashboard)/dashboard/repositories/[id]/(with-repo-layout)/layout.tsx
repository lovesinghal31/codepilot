"use client"

import { RepositoryDetailSkeleton } from "../_components/repository-skeleton"
import { RepositoryErrorState } from "../_components/error-state"
import { RepositoryHeader } from "../_components/repository-header"
import { RepositoryTabNav } from "../_components/repository-tab-nav"
import { useCurrentRepository } from "@/hooks/use-current-repository"

interface RepositoryLayoutProps {
  children: React.ReactNode
}

export default function RepositoryLayout({ children }: RepositoryLayoutProps) {
  const { data: repository, isPending, isError, error } = useCurrentRepository()

  if (isPending) {
    return <RepositoryDetailSkeleton />
  }

  if (isError || !repository) {
    return (
      <RepositoryErrorState
        error={
          error instanceof Error ? error.message : "Failed to load repository."
        }
      />
    )
  }

  return (
    <div className="space-y-6">
      <RepositoryHeader />
      <RepositoryTabNav />
      {children}
    </div>
  )
}
