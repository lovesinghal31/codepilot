import axios, {
  AxiosError,
  AxiosInstance,
  InternalAxiosRequestConfig,
} from "axios"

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
        case 400:
          return Promise.reject(new Error(message))

        case 401:
          return Promise.reject(new Error("Unauthorized"))

        case 403:
          return Promise.reject(new Error("Forbidden"))

        case 404:
          return Promise.reject(new Error("Resource not found"))

        case 429:
          return Promise.reject(new Error("Too many requests"))

        case 500:
        case 502:
        case 503:
          return Promise.reject(new Error("Server error"))

        default:
          return Promise.reject(new Error(message))
      }
    }
  )

  return client
}
