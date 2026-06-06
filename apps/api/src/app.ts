import express, { type Express } from "express"
import dotenv from 'dotenv'

import { configureExpress } from "@/config/express.js"
import { registerRoutes } from "@/routes/index.js"
import { errorMiddleware } from "@/middlewares/error-handler.js"


dotenv.config({
    path: './.env'
})

const app: Express = express()

configureExpress(app)

registerRoutes(app)

app.use(errorMiddleware.handle)

export { app }
