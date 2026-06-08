import pino, { type LoggerOptions } from "pino"
import { env } from "../config/env.js"

const isProduction = env.isProduction()

export const pinoConfig: LoggerOptions = {
  level: env.LOG_LEVEL ?? "info",
  base: {
    service: env.SERVICE_NAME,
  },
  timestamp: pino.stdTimeFunctions.isoTime,

  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "password",
      "hashedPassword",
      "accessToken",
      "*.password",
      "*.token",
    ],
    censor: "[REDACTED]",
  },

  serializers: {
    req(req) {
      return {
        id: req.id,
        method: req.method,
        url: req.url,
        ip: req.ip,
      }
    },
    res(res) {
      return {
        statusCode: res.statusCode,
      }
    },
    err(err) {
      return {
        type: err.name,
        message: err.message,
        stack: err.stack,
      }
    },
  },

  transport: isProduction
    ? {
        targets: [
          {
            target: "pino-pretty",
            options: {
              colorize: true,
              translateTime: "HH:MM:ss Z",
              ignore: "pid,hostname",
              singleLine: true,
            },
          },
          {
            target: "pino/file",
            options: {
              destination: "./logs/app.log",
              mkdir: true,
            },
          },
          {
            target: "pino/file",
            level: "error",
            options: {
              destination: "./logs/error.log",
              mkdir: true,
            },
          },
        ],
      }
    : {
        target: "pino-pretty",
        options: {
          colorize: true,
          translateTime: "HH:MM:ss Z",
          ignore: "pid,hostname",
          singleLine: true,
        },
      },
}
