"use client"

import { Badge } from "@repo/ui/components/badge"
import { STATUS_CONFIG, INGESTION_STATUS_CONFIG } from "../_lib/utils"

type RepoStatus = keyof typeof STATUS_CONFIG
type IngestionStatus = keyof typeof INGESTION_STATUS_CONFIG

export function RepoStatusBadge({ status }: { status: RepoStatus }) {
  const config = STATUS_CONFIG[status]
  const Icon = config.icon
  return (
    <Badge variant={config.variant}>
      <Icon
        className={`size-3${status === "INGESTING" ? " animate-spin" : ""}`}
      />
      {config.label}
    </Badge>
  )
}

export function IngestionStatusBadge({ status }: { status: IngestionStatus }) {
  const config = INGESTION_STATUS_CONFIG[status]
  const Icon = config.icon
  return (
    <Badge variant={config.variant}>
      <Icon
        className={`size-3${status === "RUNNING" ? " animate-spin" : ""}`}
      />
      {config.label}
    </Badge>
  )
}
