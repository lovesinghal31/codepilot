import {
  IngestionStatus,
  Prisma,
  RepositoryStatus,
  type RepositoryOverview,
  type RepositoryHealth,
} from "@repo/db"

const repositoryQuery = {
  include: {
    ingestion: {
      orderBy: {
        createdAt: "desc",
      },
      take: 5,
    },
  },
} satisfies Prisma.RepositoryDefaultArgs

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

export interface ConnectRepositoryResponse {
  repositoryId: string
  connected: boolean
  alreadyExists: boolean
}

export interface IngestRepositoryResponse {
  repositoryId: string
  ingestionId: string
  status: string
}
