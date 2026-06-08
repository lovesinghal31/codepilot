import cron from "node-cron"
import { logger } from "@repo/shared/logger/index"
import { SessionService } from "@/modules/auth/session/session.service.js"

export class SessionCleanupJob {
  private readonly sessionService: SessionService

  constructor() {
    this.sessionService = new SessionService()
  }

  public start(): void {
    cron.schedule(
      "0 */6 * * *",
      async () => {
        try {
          logger.info("Starting session cleanup job")
          const deleted = await this.sessionService.cleanupExpiredSessions()
          logger.info(
            `Session cleanup job completed, deleted ${deleted} expired sessions`
          )
        } catch (error) {
          logger.error(
            `Error during session cleanup job: ${error instanceof Error ? error.message : String(error)}`
          )
        }
      },
      {
        timezone: "UTC",
      }
    )
    logger.info("Session cleanup job scheduled to run every 6 hours")
  }
}
