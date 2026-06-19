import { Router, type Router as ExpressRouter, type Request } from "express"
import { validate } from "@/middlewares/validate.js"
import { authMiddleware } from "@/middlewares/auth.js"
import { TestController } from "@/modules/test/test.controller.js"
import {
  ConnectRepositoryDto,
  connectRepositorySchema,
} from "@repo/shared/schemas/dto/repository.validation"

const router: ExpressRouter = Router()
const testController = new TestController()

router.post("/repository-job", testController.createRepositoryJob)

router.get(
  "/repositories/github",
  authMiddleware.authenticate,
  testController.getGithubRepositories
)

router.get(
  "/repositories/github/:githubRepoId",
  authMiddleware.authenticate,
  testController.getGithubRepository
)

router.get(
  "/chat-service-test",
  authMiddleware.optional,
  testController.chatServiceTest
)

router.get(
  "/retrieval-service-test",
  authMiddleware.optional,
  testController.retrievalServiceTest
)

export { router as testRouter }
