import crypto from "node:crypto"
import { pinoHttp } from "pino-http"
import { logger } from "@repo/shared/logger/index"
import { StatusCodes } from "http-status-codes"

export const httpLogger = pinoHttp({
  logger,

  quietReqLogger: true,
  quietResLogger: true,

  wrapSerializers: false,

  serializers: {
    req() {
      return undefined
    },

    res() {
      return undefined
    },

    err(error) {
      return {
        name: error.name,
        message: error.message,
        stack: error.stack,
      }
    },
  },

  genReqId(req, res) {
    const existingId = req.headers["x-request-id"]

    if (typeof existingId === "string") {
      return existingId
    }

    const requestId = crypto.randomUUID()

    res.setHeader("x-request-id", requestId)

    return requestId
  },

  customLogLevel(_req, res, error) {
    if (error || res.statusCode >= StatusCodes.INTERNAL_SERVER_ERROR) {
      return "error"
    }

    if (res.statusCode >= StatusCodes.BAD_REQUEST) {
      return "warn"
    }

    return "info"
  },

  customProps(req, res) {
    return {
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      ip: req.socket.remoteAddress,
    }
  },

  customSuccessMessage() {
    return "Request completed"
  },

  customErrorMessage() {
    return "Request failed"
  },

  autoLogging: {
    ignore(req) {
      return (
        req.url === "/health" ||
        req.url === "/ready" ||
        req.url === "/favicon.ico"
      )
    },
  },
})
