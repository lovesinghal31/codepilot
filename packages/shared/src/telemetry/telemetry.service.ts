import { logger } from "../logger/index.js"
import type { AiTelemetryEvent } from "./telemetry.types.js"

export class TelemetryService {
  track(event: AiTelemetryEvent) {
    logger.info(
      {
        telemetry: true,
        operation: event.operation,
        repositoryId: event.repositoryId,
        userId: event.userId,
        durationMs: event.durationMs,
        success: event.success,
        metadata: event.metadata,
      },
      "Telemetry Event"
    )
  }
}

export const telemetryService = new TelemetryService()
