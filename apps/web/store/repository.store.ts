import { create } from "zustand"
import type {
  DbRepositoryWithIngestion,
  LatestIngestionStatusResponse,
  RepositoryOverviewResponse,
  RepositoryHealthResponse,
} from "@repo/shared/types/domain/repository/repository.types"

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

  // Health
  isHealthLoading: boolean
  health: RepositoryHealthResponse | null

  // Setters
  setRepositoryId: (id: string) => void
  setRepository: (repository: DbRepositoryWithIngestion | null) => void
  setIsLoading: (isLoading: boolean) => void
  setError: (error: string | null) => void
  setIsIngesting: (isIngesting: boolean) => void
  setIngestResult: (result: RepositoryState["ingestResult"]) => void
  setIsLatestStatusLoading: (isLoading: boolean) => void
  setLatestIngestionStatus: (
    status: LatestIngestionStatusResponse | null
  ) => void
  setIsOverviewLoading: (isLoading: boolean) => void
  setOverview: (overview: RepositoryOverviewResponse | null) => void
  setIsHealthLoading: (isLoading: boolean) => void
  setHealth: (health: RepositoryHealthResponse | null) => void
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
  isHealthLoading: false,
  health: null,
}

export const useRepositoryStore = create<RepositoryState>((set) => ({
  ...initialState,

  setRepositoryId: (id) => set({ repositoryId: id }),
  setRepository: (repository) => set({ repository }),
  setIsLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  setIsIngesting: (isIngesting) => set({ isIngesting }),
  setIngestResult: (ingestResult) => set({ ingestResult }),
  setIsLatestStatusLoading: (isLatestStatusLoading) =>
    set({ isLatestStatusLoading }),
  setLatestIngestionStatus: (latestIngestionStatus) =>
    set({ latestIngestionStatus }),
  setIsOverviewLoading: (isOverviewLoading) => set({ isOverviewLoading }),
  setOverview: (overview) => set({ overview }),
  setIsHealthLoading: (isHealthLoading) => set({ isHealthLoading }),
  setHealth: (health) => set({ health }),
  reset: () => set(initialState),
}))
