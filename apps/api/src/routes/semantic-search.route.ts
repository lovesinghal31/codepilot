import { Router, type Router as ExpressRouter } from "express"
import { semanticSearchController } from "@/modules/ai/controllers/semantic-search.controller.js"
import { authMiddleware } from "@/middlewares/auth.js"
import { validate } from "@/middlewares/validate.js"
import { semanticSearchSchema } from "@repo/shared/schemas/semantic-search"

const router: ExpressRouter = Router()

router.post(
  "/repositories/:repositoryId/search",
  authMiddleware.authenticate,
  validate({
    body: semanticSearchSchema,
  }),
  semanticSearchController.search.bind(semanticSearchController)
)

export { router as semanticSearchRouter }
