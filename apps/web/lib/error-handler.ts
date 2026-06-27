import axios, { AxiosError } from "axios"

interface ApiErrorResponse {
  success?: false
  message?: string
  code?: string
  errors?: Record<string, string[]>
}

const DEFAULT_ERROR_MESSAGE = "Something went wrong. Please try again."

export const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    return handleAxiosError(error)
  }
  if (error instanceof Error) {
    return error.message || DEFAULT_ERROR_MESSAGE
  }
  return DEFAULT_ERROR_MESSAGE
}

const handleAxiosError = (error: AxiosError<ApiErrorResponse>): string => {
  if (axios.isCancel(error)) {
    return "Request was cancelled"
  }
  if (error.code === "ECONNABORTED") {
    return "Request timeout. Please try again."
  }
  if (!error.response) {
    return navigator.onLine
      ? "Unable to connect to server."
      : "No internet connection."
  }
  const { status, data } = error.response
  if (data?.message?.trim()) {
    return data.message
  }
  switch (status) {
    case 400:
      return "Invalid request."
    case 401:
      return "Please log in again."
    case 403:
      return "You do not have permission."
    case 404:
      return "Requested resource not found."
    case 409:
      return "Conflict occurred."
    case 422:
      return "Validation failed."
    case 429:
      return "Too many requests. Please try again later."
    case 500:
    case 502:
    case 503:
    case 504:
      return "Server error. Please try again later."
    default:
      return DEFAULT_ERROR_MESSAGE
  }
}
