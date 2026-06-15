import { createApiClient } from "./base"

/**
 * Standard REST API client
 * For CRUD, auth, dashboard, etc.
 */
export const api = createApiClient({
  timeout: 10_000,
})

/**
 * AI API client
 * For long-running LLM/chat responses
 */
export const aiApi = createApiClient({
  timeout: 1000 * 60 * 5, // 5 minutes
})
