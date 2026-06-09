// src/services/user.service.ts

import { api } from "@/lib/api"
import { getErrorMessage } from "@/lib/error-handler"

import type { ApiResponse } from "@repo/shared/types/ApiResponse"
import type { IUser } from "@repo/shared/types/User"

export class UserService {
  private static readonly ENDPOINTS = {
    LOGIN: "/auth/github",
    LOGOUT: "/auth/logout",
    CURRENT_USER: "/auth/me",
  } as const
  public static async getCurrentUser(): Promise<IUser | null> {
    try {
      const { data } = await api.get<ApiResponse<IUser>>(
        this.ENDPOINTS.CURRENT_USER
      )
      return data.success ? (data.data ?? null) : null
    } catch (error) {
      console.error("Error fetching current user:", getErrorMessage(error))
      return null
    }
  }

  public static loginWithGitHub(): void {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL
    if (!apiUrl) {
      throw new Error("NEXT_PUBLIC_API_URL is missing")
    }
    window.location.assign(`${apiUrl}${this.ENDPOINTS.LOGIN}`)
  }

  public static async logout(): Promise<void> {
    const { data } = await api.post<ApiResponse>(this.ENDPOINTS.LOGOUT)
    if (!data.success) {
      throw new Error("Logout failed")
    }
  }
}
