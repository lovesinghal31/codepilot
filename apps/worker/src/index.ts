import dotenv from "dotenv"
import { logger } from "@repo/shared/logger/index"
import { redis } from "@repo/shared/config/redis"
import { queueModule } from "./infrastructure/queue/queue.module.js"
import { queueModule as internalQueueModule } from "./internal-queue/queue.module.js"

dotenv.config({
  path: "./.env",
})

logger.info("Starting worker queue service...")

/**
 * Boot workers
 */
void queueModule

logger.info("Worker queue service started successfully")

/**
 * Graceful shutdown
 */
async function gracefulShutdown(signal: string): Promise<void> {
  try {
    logger.warn({ signal }, "Received shutdown signal")
    await internalQueueModule.close()
    await queueModule.close()
    await redis.quit()
    logger.info("Worker queue service shut down successfully")
    process.exit(0)
  } catch (error) {
    logger.error({ error }, "Failed to shutdown worker queue service")
    process.exit(1)
  }
}

/**
 * Process events
 */
process.on("SIGINT", () => {
  void gracefulShutdown("SIGINT")
})

process.on("SIGTERM", () => {
  void gracefulShutdown("SIGTERM")
})

process.on("uncaughtException", (error) => {
  logger.error({ error }, "Uncaught Exception")

  process.exit(1)
})

process.on("unhandledRejection", (reason) => {
  logger.error({ reason }, "Unhandled Rejection")
})
