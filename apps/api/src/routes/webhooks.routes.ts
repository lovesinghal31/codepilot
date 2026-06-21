import { Router, type Router as ExpressRouter } from "express"
import { GithubWebhookController } from "@/modules/github/github-webhook.controller.js"

const router: ExpressRouter = Router()
const githubWebhookController = new GithubWebhookController()

router.post("/github", githubWebhookController.handle)

export { router as webhooksRouter }
