import pino from "pino"
import { pinoConfig } from "./config.js"

export const logger = pino(pinoConfig)
