import { Router, type Router as ExpressRouter } from "express"
import { prisma } from "@repo/db"
import { redis } from "@repo/shared/config/redis"
import { env } from "@repo/shared/config/env"
import { logger } from "@repo/shared/logger/index"
import { StatusCodes } from "http-status-codes"

const router: ExpressRouter = Router()

router.get("/health", async (_req, res) => {
  return res.status(StatusCodes.OK).json({
    success: true,
    status: "OK",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  })
})

router.get("/ready", async (_req, res) => {
  try {
    const checks = {
      database: false,
      redis: false,
    }

    await prisma.$queryRaw`SELECT 1`
    checks.database = true

    const redisPing = await redis.ping()
    checks.redis = redisPing === "PONG"

    const isReady = Object.values(checks).every((status) => status === true)

    return res.status(isReady ? StatusCodes.OK : StatusCodes.SERVICE_UNAVAILABLE).json({
      success: isReady,
      status: isReady ? "ready" : "not_ready",
      services: checks,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    logger.error({ error }, "Readiness check failed")
    return res.status(StatusCodes.SERVICE_UNAVAILABLE).json({
      success: false,
      status: "not_ready",
      timestamp: new Date().toISOString(),
    })
  }
})

router.get("/version", async (_req, res) => {
  return res.status(StatusCodes.OK).json({
    name: "codepilot-api",
    version: env.APP_VERSION,
    node: process.version,
    environment: env.NODE_ENV,
    timestamp: new Date().toISOString(),
  })
})

export { router as systemRouter }
