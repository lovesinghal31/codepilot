type QueryValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | readonly (string | number | boolean)[]

type QueryParams = Record<string, QueryValue>

/**
 * Appends serialized query parameters to a path.
 *
 * @param path - The path to which the query string is appended
 * @param query - The query parameters to serialize; null and undefined values are skipped, and array values are repeated
 * @returns The path with an encoded query string, or the original path when no parameters remain
 */
export function withQuery(path: string, query?: QueryParams): string {
  if (!query) return path
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value == null) continue
    if (Array.isArray(value)) {
      value.forEach((v) => params.append(key, String(v)))
    } else {
      params.set(key, String(value))
    }
  }
  const qs = params.toString()
  return qs ? `${path}?${qs}` : path
}
