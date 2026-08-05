import type { RequestHandler } from "express"
import { z } from "zod"

interface ValidationSchemas<TBody, TQuery, TParams> {
  body?: z.ZodType<TBody>
  query?: z.ZodType<TQuery>
  params?: z.ZodType<TParams>
}

/**
 * Creates middleware that validates configured request components and stores the results in `req.validated`.
 *
 * @param schemas - Optional schemas for the request body, query, and route parameters
 * @returns Middleware that forwards validation errors to the next handler
 */
export function validate<TBody = unknown, TQuery = unknown, TParams = unknown>(
  schemas: ValidationSchemas<TBody, TQuery, TParams>
): RequestHandler {
  return (req, _res, next) => {
    try {
      req.validated = {
        body: schemas.body ? schemas.body.parse(req.body) : req.body,
        query: schemas.query ? schemas.query.parse(req.query) : req.query,
        params: schemas.params ? schemas.params.parse(req.params) : req.params,
      }
      next()
    } catch (error) {
      next(error)
    }
  }
}
