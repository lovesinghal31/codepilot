import type { Express } from "express"
import { systemRouter } from "@/routes/system.routes.js"
import { authRouter } from "@/routes/auth.routes.js"
import { repositoryRouter } from "./repository.routes.js"
import { aiRoutes } from "./ai.routes.js"
import { semanticSearchRouter } from "./semantic-search.route.js"
import { webhooksRouter } from "./webhooks.routes.js"
import { githubRouter } from "./github.routes.js"
import { pullRequestRouter } from "./pull-request.routes.js"
import { conversationRouter } from "./conversation.routes.js"

export const registerRoutes = (app: Express): void => {
  app.use("/", systemRouter)
  app.use("/api/auth", authRouter)
  app.use("/api/repository", repositoryRouter)
  app.use("/api/ai", aiRoutes)
  app.use("/api/semantic-search", semanticSearchRouter)
  app.use("/webhooks", webhooksRouter)
  app.use("/api/github", githubRouter)
  app.use("/api/pull-request", pullRequestRouter)
  app.use("/api/conversations", conversationRouter)
}
