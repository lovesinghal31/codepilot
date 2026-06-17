export interface AiTelemetryEvent {
  operation: string
  repositoryId?: string
  userId?: string
  durationMs: number
  success: boolean
  metadata?: Record<string, unknown>
}
