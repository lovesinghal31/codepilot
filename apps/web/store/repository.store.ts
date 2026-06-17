import { create } from "zustand"
import type {
  DbRepositoryWithIngestion,
  LatestIngestionStatusResponse,
  RepositoryOverviewResponse,
} from "@repo/shared/types/Repository"

type RepositoryState = {
  // Core data
  repositoryId: string | null
  repository: DbRepositoryWithIngestion | null
  isLoading: boolean
  error: string | null

  // Ingestion trigger
  isIngesting: boolean
  ingestResult: {
    repositoryId: string
    ingestionId: string
    status: string
  } | null

  // Latest status
  isLatestStatusLoading: boolean
  latestIngestionStatus: LatestIngestionStatusResponse | null

  // Overview
  isOverviewLoading: boolean
  overview: RepositoryOverviewResponse | null

  // Setters
  setRepositoryId: (id: string) => void
  setRepository: (repository: DbRepositoryWithIngestion | null) => void
  setIsLoading: (isLoading: boolean) => void
  setError: (error: string | null) => void
  setIsIngesting: (isIngesting: boolean) => void
  setIngestResult: (result: RepositoryState["ingestResult"]) => void
  setIsLatestStatusLoading: (isLoading: boolean) => void
  setLatestIngestionStatus: (status: LatestIngestionStatusResponse | null) => void
  setIsOverviewLoading: (isLoading: boolean) => void
  setOverview: (overview: RepositoryOverviewResponse | null) => void
  reset: () => void
}

const initialState = {
  repositoryId: null,
  repository: null,
  isLoading: true,
  error: null,
  isIngesting: false,
  ingestResult: null,
  isLatestStatusLoading: false,
  latestIngestionStatus: null,
  isOverviewLoading: false,
  overview: null,
}

export const useRepositoryStore = create<RepositoryState>((set) => ({
  ...initialState,

  setRepositoryId: (id) => set({ repositoryId: id }),
  setRepository: (repository) => set({ repository }),
  setIsLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  setIsIngesting: (isIngesting) => set({ isIngesting }),
  setIngestResult: (ingestResult) => set({ ingestResult }),
  setIsLatestStatusLoading: (isLatestStatusLoading) => set({ isLatestStatusLoading }),
  setLatestIngestionStatus: (latestIngestionStatus) => set({ latestIngestionStatus }),
  setIsOverviewLoading: (isOverviewLoading) => set({ isOverviewLoading }),
  setOverview: (overview) => set({ overview }),
  reset: () => set(initialState),
}))
