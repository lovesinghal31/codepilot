import { api } from "@/lib/api/index"

import type { ApiResponse } from "@repo/shared/types/ApiResponse"

export class UserService {
  private static readonly ENDPOINTS = {
    LOGIN: "/auth/github",
    LOGOUT: "/auth/logout",
  } as const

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
