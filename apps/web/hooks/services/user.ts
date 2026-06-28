import { api } from "@/lib/api/index"

import type { ApiResponse } from "@repo/shared/types/ApiResponse"
import { IUser } from "@repo/shared/types/domain/auth/user.types"

export class UserService {
  private static readonly ENDPOINTS = {
    LOGIN: "/auth/github",
    LOGOUT: "/auth/logout",
    ME: "/auth/me",
  } as const

  public static loginWithGitHub(): void {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL
    if (!apiUrl) {
      throw new Error("NEXT_PUBLIC_API_URL is missing")
    }
    window.location.assign(`${apiUrl}${UserService.ENDPOINTS.LOGIN}`)
  }

  public static async me(): Promise<IUser | null> {
    try {
      const response = await api.get<ApiResponse<IUser>>(
        UserService.ENDPOINTS.ME
      )
      const user = response.data.data
      if (!response.data.success || !user) {
        return null
      }
      return user
    } catch (error) {
      console.error("Error fetching user data:", error)
      return null
    }
  }

  public static async logout(): Promise<void> {
    const { data } = await api.post<ApiResponse>(UserService.ENDPOINTS.LOGOUT)
    if (!data.success) {
      throw new Error("Logout failed")
    }
  }
}
