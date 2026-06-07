import type { Express } from "express"
import { systemRouter } from "@/routes/system.routes.js"
import { authRouter } from "@/routes/auth.routes.js"

export const registerRoutes = (app: Express): void => {
  app.use("/", systemRouter)
  app.use("/api/auth", authRouter)
}
