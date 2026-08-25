import type { NextFunction, Request, Response } from "express"
import jwt from "jsonwebtoken"
import { env } from "@repo/shared/config/env"
import { logger } from "@repo/shared/logger/index"
import { ApiError } from "@repo/shared/types/ApiError"
import { Prisma } from "@repo/db"
import { ZodError } from "zod"
import { StatusCodes } from "http-status-codes"

class ErrorMiddleware {
  private static instance: ErrorMiddleware

  private constructor() {}

  public static getInstance(): ErrorMiddleware {
    if (!ErrorMiddleware.instance) {
      ErrorMiddleware.instance = new ErrorMiddleware()
    }

    return ErrorMiddleware.instance
  }

  private logError(err: unknown, req: Request): void {
    const requestInfo = [
      `[${req.method}]`,
      req.originalUrl,
      `IP: ${req.ip}`,
    ].join(" ")

    if (err instanceof Error) {
      logger.error(err, requestInfo)
    } else {
      logger.error({ error: String(err), request: requestInfo })
    }
  }

  public handle = (
    err: unknown,
    req: Request,
    res: Response,
    _next: NextFunction
  ): Response | void => {
    this.logError(err, req)

    // Custom API errors
    if (err instanceof ApiError) {
      return res.status(err.statusCode).json({
        success: false,
        message: err.message,
        ...(env.NODE_ENV === "development" && {
          stack: err.stack,
        }),
      })
    }

    // zod validation errors
    if (err instanceof ZodError) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: "Validation failed",
        errors: err.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      })
    }

    // Prisma Known Request Errors
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      let message = "Database error"
      switch (err.code) {
        case "P2002":
          message = "Unique constraint failed (input contains duplicate value)"
          break
        case "P2003":
          message = "Foreign key constraint failed"
          break
        case "P2025":
          message = "Record not found"
          break
        // Add more cases as needed
      }
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message,
      })
    }

    if (err instanceof Prisma.PrismaClientValidationError) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: "Database validation error",
      })
    }

    // JWT errors
    if (err instanceof jwt.JsonWebTokenError) {
      return res.status(StatusCodes.UNAUTHORIZED).json({
        success: false,
        message: "Invalid token",
      })
    }

    if (err instanceof jwt.TokenExpiredError) {
      return res.status(StatusCodes.UNAUTHORIZED).json({
        success: false,
        message: "Token expired",
      })
    }

    if (err instanceof jwt.NotBeforeError) {
      return res.status(StatusCodes.UNAUTHORIZED).json({
        success: false,
        message: "Token not active",
      })
    }

    // Unknown errors
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Internal Server Error",
      ...(env.NODE_ENV === "development" && {
        stack: err instanceof Error ? err.stack : String(err),
      }),
    })
  }
}

export const errorMiddleware = ErrorMiddleware.getInstance()
