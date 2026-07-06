import { env } from "@repo/shared/config/env"
import { prisma } from "@repo/db"
import { logger } from "@repo/shared/logger/index"
import { redis } from "@repo/shared/config/redis"
import { SessionCleanupJob } from "@/jobs/session-cleanup.job.js"
import { queueModule } from "@/queue/queue.module.js"

import { app } from "@/app.js"

let isShuttingDown = false

const bootstrap = (): void => {
  const cleanupJob = new SessionCleanupJob()
  cleanupJob.start()

  const listener = app.listen(env.PORT, () => {
    logger.info({ port: env.PORT }, "API server is running on port %d")
  })

  const gracefulShutdown = async (
    signal: string,
    error?: unknown
  ): Promise<void> => {
    if (isShuttingDown) return

    isShuttingDown = true

    logger.warn({ signal }, "Received shutdown signal: %s")

    try {
      const forceShutdown = setTimeout(() => {
        logger.fatal("Forcefully shutting down after timeout")
        process.exit(1)
      }, 10_000)

      forceShutdown.unref()

      // Stop new requests
      await new Promise<void>((resolve, reject) => {
        listener.close((err) => {
          if (err) {
            reject(err)
            return
          }

          resolve()
        })
      })

      logger.info("HTTP server closed")

      // Cleanup
      await queueModule.close()
      logger.info("Queue module closed")

      await redis.quit()
      logger.info("Redis disconnected")

      await prisma.$disconnect()
      logger.info("Database disconnected")

      if (error) {
        logger.fatal(error, "Error during shutdown: %s")
      }

      logger.info("Graceful shutdown completed")

      process.exit(error ? 1 : 0)
    } catch (shutdownError) {
      logger.fatal({ shutdownError }, "Error during graceful shutdown: %s")

      process.exit(1)
    }
  }

  process.on("SIGTERM", () => {
    void gracefulShutdown("SIGTERM")
  })

  process.on("SIGINT", () => {
    void gracefulShutdown("SIGINT")
  })

  process.on("uncaughtException", (error) => {
    void gracefulShutdown("uncaughtException", error)
  })

  process.on("unhandledRejection", (reason) => {
    void gracefulShutdown("unhandledRejection", reason)
  })
}

bootstrap()
