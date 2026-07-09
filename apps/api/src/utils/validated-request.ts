import type { Request } from "express"

export function validated<TBody, TQuery, TParams>(req: Request) {
  return req.validated as {
    body: TBody
    query: TQuery
    params: TParams
  }
}
