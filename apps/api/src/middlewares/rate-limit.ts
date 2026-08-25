import type { NextFunction, Request, Response } from "express"
import { redis } from "@repo/shared/config/redis"
import { ApiError } from "@repo/shared/types/ApiError"
import { StatusCodes } from "http-status-codes"

interface RateLimitOptions {
  windowSizeInSeconds: number
  maxRequests: number
  endPointName?: string
}

class RateLimiterMiddleware {
  private static instance: RateLimiterMiddleware
  private constructor() {}

  public static getInstance(): RateLimiterMiddleware {
    if (!RateLimiterMiddleware.instance) {
      RateLimiterMiddleware.instance = new RateLimiterMiddleware()
    }

    return RateLimiterMiddleware.instance
  }

  private sanitizeEndpointName(name?: string): string | null {
    if (!name) {
      return null
    }
    return name.trim().replace(/\s+/g, "_").replace(/[^\w]/g, "_").toLowerCase()
  }

  private getRateLimitKey(req: Request, endPointName?: string): string {
    const ip = req.ip || req.socket.remoteAddress || "unknown"
    const sanitizedEndpoint = this.sanitizeEndpointName(endPointName)
    return `rate_limit:${ip}${sanitizedEndpoint ? `:${sanitizedEndpoint}` : ""}`
  }

  public limit = ({
    windowSizeInSeconds,
    maxRequests,
    endPointName,
  }: RateLimitOptions) => {
    if (windowSizeInSeconds <= 0 || maxRequests <= 0) {
      throw new Error("Invalid rate limit configuration")
    }
    return async (
      req: Request,
      res: Response,
      next: NextFunction
    ): Promise<void> => {
      try {
        const key = this.getRateLimitKey(req, endPointName)
        const currentCount = await redis.incr(key)
        if (currentCount === 1) {
          await redis.expire(key, windowSizeInSeconds)
        }
        const ttl = await redis.ttl(key)
        const remaining = Math.max(maxRequests - currentCount, 0)
        res.setHeader("X-RateLimit-Limit", maxRequests)
        res.setHeader("X-RateLimit-Remaining", remaining)
        res.setHeader("X-RateLimit-Reset", ttl)
        if (currentCount > maxRequests) {
          res.setHeader("Retry-After", ttl)
          throw new ApiError(StatusCodes.TOO_MANY_REQUESTS, "Too many requests. Please try again later.")
        }
        next()
      } catch (error) {
        next(error)
      }
    }
  }
}

export const rateLimiter = RateLimiterMiddleware.getInstance()
