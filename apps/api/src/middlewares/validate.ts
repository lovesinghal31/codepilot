import { Request, Response, NextFunction } from "express"
import { z } from "zod"

type ValidationSchemas = {
  body?: z.ZodType
  query?: z.ZodType
  params?: z.ZodType
}

export const validate =
  (schemas: ValidationSchemas) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    try {
      if (schemas.params) {
        req.params = schemas.params.parse(req.params) as typeof req.params
      }

      if (schemas.query) {
        req.query = schemas.query.parse(req.query) as typeof req.query
      }

      if (schemas.body) {
        req.body = schemas.body.parse(req.body)
      }

      next()
    } catch (error) {
      next(error)
    }
  }
