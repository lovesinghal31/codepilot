import {
  IngestionStatus,
  Prisma,
  RepositoryStatus,
  type RepositoryOverview,
  type RepositoryHealth,
} from "@repo/db"
import type { repositoryQuery } from "./repository.args.js"

export type DbRepositoryWithIngestion = Prisma.RepositoryGetPayload<
  typeof repositoryQuery
>

export type RepositoryOverviewResponse = RepositoryOverview
export type RepositoryHealthResponse = RepositoryHealth

export interface LatestIngestionStatusResponse {
  repositoryId: string
  repositoryStatus: RepositoryStatus
  ingestion: {
    id: string
    status: IngestionStatus
    filesScanned: number
    chunksCreated: number
    durationMs: number | null
    startedAt: Date | null
    completedAt: Date | null
    error: string | null
  } | null
}
