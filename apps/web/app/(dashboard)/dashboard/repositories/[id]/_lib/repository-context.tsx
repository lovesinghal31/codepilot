"use client"

import { createContext, useContext } from "react"
import type {
  DbRepositoryWithIngestion,
  LatestIngestionStatusResponse,
  RepositoryOverviewResponse,
} from "@repo/shared/types/domain/repository/repository.types"

export interface RepositoryContextValue {
  repositoryId: string
  repository: DbRepositoryWithIngestion
  // Ingestion
  isIngesting: boolean
  ingestResult: { repositoryId: string; ingestionId: string; status: string } | null
  handleIngestRepository: () => Promise<void>
  // Latest status
  isLatestStatusLoading: boolean
  latestIngestionStatus: LatestIngestionStatusResponse | null
  handleFetchLatestStatus: () => Promise<void>
  // Overview
  isOverviewLoading: boolean
  overview: RepositoryOverviewResponse | null
  fetchOverview: () => Promise<void>
}

export const RepositoryContext = createContext<RepositoryContextValue | null>(null)

export function useRepositoryContext() {
  const ctx = useContext(RepositoryContext)
  if (!ctx) {
    throw new Error(
      "useRepositoryContext must be used within RepositoryLayout"
    )
  }
  return ctx
}
