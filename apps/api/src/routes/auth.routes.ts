import { Router, type Router as ExpressRouter } from "express"
import { AuthController } from "@/modules/auth/auth.controller.js"
import { authMiddleware } from "@/middlewares/auth.js"
import { rateLimiter } from "@/middlewares/rate-limit.js"

const router: ExpressRouter = Router()
const authController = new AuthController()

router.get(
  "/github",
  rateLimiter.limit({
    maxRequests: 5,
    windowSizeInSeconds: 60,
    endPointName: "/auth/github",
  }),
  authController.loginWithGithub
)
router.get(
  "/github/callback",
  rateLimiter.limit({
    maxRequests: 5,
    windowSizeInSeconds: 60,
    endPointName: "/auth/github/callback",
  }),
  authController.githubCallback
)
router.post(
  "/logout",
  rateLimiter.limit({
    maxRequests: 5,
    windowSizeInSeconds: 60,
    endPointName: "/auth/logout",
  }),
  authMiddleware.authenticate,
  authController.logout
)
router.get(
  "/me",
  rateLimiter.limit({
    maxRequests: 20,
    windowSizeInSeconds: 60,
    endPointName: "/auth/me",
  }),
  authMiddleware.authenticate,
  authController.me
)

export { router as authRouter }
