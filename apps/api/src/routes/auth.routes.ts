import { Router, type Router as ExpressRouter } from "express"
import { AuthController } from "@/modules/auth/auth.controller.js"
import { authMiddleware } from "@/middlewares/auth.js"

const router: ExpressRouter = Router()
const authController = new AuthController()

router.get("/github", authController.loginWithGithub)
router.get("/github/callback", authController.githubCallback)
router.post("/logout", authMiddleware.authenticate, authController.logout)
router.get("/me", authMiddleware.authenticate, authController.me)

export { router as authRouter }
