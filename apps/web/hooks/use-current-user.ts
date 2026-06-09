"use client"

import { useEffect, useState } from "react"

import { UserService } from "@/hooks/services/user"
import type { IUser } from "@repo/shared/types/User"

type CurrentUserState = {
  user: IUser | null
  isLoading: boolean
  isAuthenticated: boolean
}

export function useCurrentUser(): CurrentUserState {
  const [user, setUser] = useState<IUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function fetchUser() {
      try {
        const currentUser = await UserService.getCurrentUser()
        if (!cancelled) {
          setUser(currentUser)
        }
      } catch {
        if (!cancelled) {
          setUser(null)
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    fetchUser()

    return () => {
      cancelled = true
    }
  }, [])

  return {
    user,
    isLoading,
    isAuthenticated: user !== null,
  }
}
