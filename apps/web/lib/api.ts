// src/lib/api.ts

import axios, { AxiosError, InternalAxiosRequestConfig } from "axios"

const API_URL = process.env.NEXT_PUBLIC_API_URL

if (!API_URL) {
  throw new Error("Missing NEXT_PUBLIC_API_URL environment variable")
}

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  timeout: 10_000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
})

/**
 * Request interceptor
 * Useful for:
 * - attaching auth headers
 * - request logging
 * - tracing IDs
 */
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    return config
  },
  (error) => Promise.reject(error)
)

/**
 * Response interceptor
 * Centralized API error handling
 */
api.interceptors.response.use(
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
        // Optional:
        // redirect to login
        // clear auth state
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
