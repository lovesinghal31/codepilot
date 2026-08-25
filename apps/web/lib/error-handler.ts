import axios, { AxiosError } from "axios"
import { StatusCodes } from "http-status-codes"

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
    case StatusCodes.BAD_REQUEST:
      return "Invalid request."
    case StatusCodes.UNAUTHORIZED:
      return "Please log in again."
    case StatusCodes.FORBIDDEN:
      return "You do not have permission."
    case StatusCodes.NOT_FOUND:
      return "Requested resource not found."
    case StatusCodes.CONFLICT:
      return "Conflict occurred."
    case StatusCodes.UNPROCESSABLE_ENTITY:
      return "Validation failed."
    case StatusCodes.TOO_MANY_REQUESTS:
      return "Too many requests. Please try again later."
    case StatusCodes.INTERNAL_SERVER_ERROR:
    case StatusCodes.BAD_GATEWAY:
    case StatusCodes.SERVICE_UNAVAILABLE:
    case StatusCodes.GATEWAY_TIMEOUT:
      return "Server error. Please try again later."
    default:
      return DEFAULT_ERROR_MESSAGE
  }
}
