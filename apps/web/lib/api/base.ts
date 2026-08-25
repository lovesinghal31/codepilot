import axios, {
  AxiosError,
  AxiosInstance,
  InternalAxiosRequestConfig,
} from "axios"
import { StatusCodes } from "http-status-codes"

const API_URL = process.env.NEXT_PUBLIC_API_URL

if (!API_URL) {
  throw new Error("Missing NEXT_PUBLIC_API_URL environment variable")
}

interface CreateApiClientOptions {
  timeout?: number
  headers?: Record<string, string>
}

export function createApiClient({
  timeout = 10_000,
  headers = {},
}: CreateApiClientOptions = {}): AxiosInstance {
  const client = axios.create({
    baseURL: API_URL,
    withCredentials: true,
    timeout,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...headers,
    },
  })

  /**
   * Request interceptor
   */
  client.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      // attach auth tokens if needed
      return config
    },
    (error) => Promise.reject(error)
  )

  /**
   * Response interceptor
   */
  client.interceptors.response.use(
    (response) => response,

    (error: AxiosError<{ message?: string }>) => {
      // Network error
      if (!error.response) {
        return Promise.reject(new Error("Network error. Please try again."))
      }

      const status = error.response.status
      const message = error.response.data?.message ?? "Something went wrong"

      switch (status) {
        case StatusCodes.BAD_REQUEST:
          return Promise.reject(new Error(message))

        case StatusCodes.UNAUTHORIZED:
          return Promise.reject(new Error("Unauthorized"))

        case StatusCodes.FORBIDDEN:
          return Promise.reject(new Error("Forbidden"))

        case StatusCodes.NOT_FOUND:
          return Promise.reject(new Error("Resource not found"))

        case StatusCodes.TOO_MANY_REQUESTS:
          return Promise.reject(new Error("Too many requests"))

        case StatusCodes.INTERNAL_SERVER_ERROR:
        case StatusCodes.BAD_GATEWAY:
        case StatusCodes.SERVICE_UNAVAILABLE:
          return Promise.reject(new Error("Server error"))

        default:
          return Promise.reject(new Error(message))
      }
    }
  )

  return client
}
