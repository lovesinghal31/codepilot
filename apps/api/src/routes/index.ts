import type { Express } from "express"
import { systemRouter } from "@/routes/system.routes.js"

export const registerRoutes = (app: Express): void => {
  app.use("/", systemRouter)
}
