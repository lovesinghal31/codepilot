import { env } from "../config/env.js"
import { Logger } from "./logger.js"
import type { Environment } from "./types.js"

const loggerEnv = (env.NODE_ENV ?? "development") as Environment

export const logger = new Logger(loggerEnv)
