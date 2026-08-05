import type { Request } from "express"

/**
 * Retrieves the request's validated data with typed body, query, and parameter fields.
 *
 * @param req - The request containing validated data
 * @returns The validated request data with typed `body`, `query`, and `params` fields
 */
export function validated<TBody, TQuery, TParams>(req: Request) {
  return req.validated as {
    body: TBody
    query: TQuery
    params: TParams
  }
}
