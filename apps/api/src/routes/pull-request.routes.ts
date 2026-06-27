import { Router, type Router as ExpressRouter } from "express"
import { pullRequestController } from "@/modules/pull-request/pull-request.controller.js"
import { authMiddleware } from "@/middlewares/auth.js"
import { rateLimiter } from "@/middlewares/rate-limit.js"

const router: ExpressRouter = Router()

router.get(
  "/getbyrepository/:repositoryId",
  rateLimiter.limit({
    maxRequests: 20,
    windowSizeInSeconds: 60,
    endPointName: "/pull-request/getbyrepository/:repositoryId",
  }),
  authMiddleware.authenticate,
  pullRequestController.getPullRequestsByRepositoryId
)

router.get(
  "/getbyid/:pullRequestId",
  rateLimiter.limit({
    maxRequests: 20,
    windowSizeInSeconds: 60,
    endPointName: "/pull-request/getbyid/:pullRequestId",
  }),
  authMiddleware.authenticate,
  pullRequestController.getPullRequestByIdWithReviews
)

router.get(
  "/getreviews/:pullRequestId",
  rateLimiter.limit({
    maxRequests: 20,
    windowSizeInSeconds: 60,
    endPointName: "/pull-request/getreviews/:pullRequestId",
  }),
  authMiddleware.authenticate,
  pullRequestController.getPullRequestReviewsByPullRequestId
)

router.get(
  "/getreviewbyid/:pullRequestReviewId",
  rateLimiter.limit({
    maxRequests: 20,
    windowSizeInSeconds: 60,
    endPointName: "/pull-request/getreviewbyid/:pullRequestReviewId",
  }),
  authMiddleware.authenticate,
  pullRequestController.getPullRequestReviewById
)

export { router as pullRequestRouter }
