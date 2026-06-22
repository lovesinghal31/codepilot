import  { type LoggerOptions } from "pino"
import { env } from "../config/env.js"

const isProduction = env.isProduction()

const istTimestamp = () => {
  const now = new Date()

  const formatter = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    fractionalSecondDigits: 3,
    hour12: false,
  })

  const parts = Object.fromEntries(
    formatter.formatToParts(now).map(({ type, value }) => [type, value])
  )

  return `,"time":"${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}.${parts.fractionalSecond}+05:30"`
}

export const pinoConfig: LoggerOptions = {
  level: env.LOG_LEVEL ?? "info",
  base: {
    service: env.SERVICE_NAME,
  },
  timestamp: istTimestamp,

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
              translateTime: "SYS:yyyy-mm-dd HH:MM:ss",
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
          translateTime: "SYS:yyyy-mm-dd HH:MM:ss",
          ignore: "pid,hostname",
          singleLine: true,
        },
      },
}
