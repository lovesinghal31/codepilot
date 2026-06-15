import { Router, type Router as ExpressRouter } from "express"
import { aiController } from "../modules/ai/controllers/ai.controller.js"
import { authMiddleware } from "@/middlewares/auth.js"
import { validate } from "@/middlewares/validate.js"
import { askRepositorySchema } from "@/modules/ai/dto/ask-repository.dto.js"

const router: ExpressRouter = Router()

router.post(
  "/repositories/:repositoryId/ask",
  authMiddleware.authenticate,
  validate(askRepositorySchema),
  aiController.askRepository.bind(aiController)
)

router.post(
  "/repositories/:repositoryId/ask/stream",
  authMiddleware.authenticate,
  validate(askRepositorySchema),
  aiController.streamRepositoryChat.bind(aiController)
)

export { router as aiRoutes }
