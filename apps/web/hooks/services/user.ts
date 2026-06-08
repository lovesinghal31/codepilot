// src/services/user.service.ts

import { api } from "@/lib/api"
import { getErrorMessage } from "@/lib/error-handler"

import type { ApiResponse } from "@repo/shared/types/ApiResponse"
import type { IUser } from "@repo/shared/types/User"

export class UserService {
  private static readonly ENDPOINTS = {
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
}
