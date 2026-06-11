import { Router, type Router as ExpressRouter } from "express"
import { TestController } from "@/modules/test/test.controller.js"

const router: ExpressRouter = Router()
const testController = new TestController()

router.post("/repository-job", testController.createRepositoryJob)

export { router as testRouter }