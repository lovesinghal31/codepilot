import express, { type Express } from "express"
import cors from "cors"
import cookieParser from "cookie-parser"
import helmet from "helmet"
import compression from "compression"
import { env } from "@repo/shared/config/env"
import { rateLimiter } from "@/middlewares/rate-limit.js"
import { httpLogger } from "@/middlewares/logger.middleware.js"

export const configureExpress = (app: Express): void => {
  app.use(httpLogger)

  app.set("trust proxy", 1)

  app.disable("x-powered-by")

  app.use(
    helmet({
      crossOriginResourcePolicy: false,
    })
  )

  app.use(
    cors({
      origin: env.CORS_ORIGIN,
      credentials: true,
    })
  )

  app.use(
    "/webhooks/github",
    express.raw({
      type: "application/json",
    })
  )

  app.use(express.json({ limit: "100kb" }))

  app.use(express.urlencoded({ extended: true, limit: "100kb" }))

  app.use(cookieParser())

  app.use(
    compression({
      threshold: "10kb",
    })
  )

  app.use(
    rateLimiter.limit({
      windowSizeInSeconds: 60,
      maxRequests: 1000,
    })
  )
}
