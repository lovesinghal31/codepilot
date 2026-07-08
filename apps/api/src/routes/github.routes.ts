import { Router, type Router as ExpressRouter } from "express"
import { GithubController } from "@/modules/github/github.controller.js"
import { authMiddleware } from "@/middlewares/auth.js"
import { rateLimiter } from "@/middlewares/rate-limit.js"
import { validate } from "@/middlewares/validate.js"
import { githubAppVerificationDto } from "@repo/shared/schemas/dto/github-app-verification.dto"

const router: ExpressRouter = Router()
const githubController = new GithubController()

router.post(
  "/installation/verify",
  rateLimiter.limit({
    maxRequests: 10,
    windowSizeInSeconds: 60,
    endPointName: "/github/installation/verify",
  }),
  authMiddleware.authenticate,
  validate({
    body: githubAppVerificationDto,
  }),
  githubController.verifyInstallation.bind(githubController)
)

export { router as githubRouter }
