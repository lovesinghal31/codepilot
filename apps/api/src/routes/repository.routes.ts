import { Router, type Router as ExpressRouter } from "express"
import { RepositoryController } from "@/modules/repository/repository.controller.js"
import { authMiddleware } from "@/middlewares/auth.js"
import { rateLimiter } from "@/middlewares/rate-limit.js"
import { validate } from "@/middlewares/validate.js"
import { connectRepositorySchema } from "@repo/shared/schemas/dto/repository.validation"

const router: ExpressRouter = Router()
const repositoryController = new RepositoryController()

router.get(
  "/github",
  rateLimiter.limit({
    maxRequests: 20,
    windowSizeInSeconds: 60,
    endPointName: "/repository/github",
  }),
  authMiddleware.authenticate,
  repositoryController.getGithubRepositories
)

router.post(
  "/connect",
  rateLimiter.limit({
    maxRequests: 10,
    windowSizeInSeconds: 60,
    endPointName: "/repository/connect",
  }),
  authMiddleware.authenticate,
  validate(connectRepositorySchema),
  repositoryController.connectRepository
)

router.get(
  "/",
  rateLimiter.limit({
    maxRequests: 20,
    windowSizeInSeconds: 60,
    endPointName: "/repository",
  }),
  authMiddleware.authenticate,
  repositoryController.getRepositories
)

router.get(
  "/:repositoryId",
  rateLimiter.limit({
    maxRequests: 20,
    windowSizeInSeconds: 60,
    endPointName: "/repository/:repositoryId",
  }),
  authMiddleware.authenticate,
  repositoryController.getRepositoryById
)

router.post(
  "/:repositoryId/ingest",
  rateLimiter.limit({
    maxRequests: 5,
    windowSizeInSeconds: 60,
    endPointName: "/repository/:repositoryId/ingest",
  }),
  authMiddleware.authenticate,
  repositoryController.ingestRepository
)

router.get(
  "/:repositoryId/status",
  rateLimiter.limit({
    maxRequests: 20,
    windowSizeInSeconds: 60,
    endPointName: "/repository/:repositoryId/status",
  }),
  authMiddleware.authenticate,
  repositoryController.getRepositoryStatus
)

router.get(
  "/:repositoryId/overview",
  rateLimiter.limit({
    maxRequests: 20,
    windowSizeInSeconds: 60,
    endPointName: "/repository/:repositoryId/overview",
  }),
  authMiddleware.authenticate,
  repositoryController.getRepositoryOverview
)

router.get(
  "/:repositoryId/health",
  rateLimiter.limit({
    maxRequests: 20,
    windowSizeInSeconds: 60,
    endPointName: "/repository/:repositoryId/health",
  }),
  authMiddleware.authenticate,
  repositoryController.getRepositoryHealth
)

export { router as repositoryRouter }
