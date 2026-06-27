"use client"

import { useEffect, useRef } from "react"
import { api } from "@/lib/api/index"
import { useAuthStore } from "@/store/auth.store"
import { ROUTES } from "@/constants/routes"
import { ApiResponse } from "@repo/shared/types/ApiResponse"
import { IUser } from "@repo/shared/types/domain/auth/user.types"
import { useRouter } from "next/navigation"

interface Props {
  children: React.ReactNode
}

export function AuthProvider({ children }: Props) {
  const router = useRouter()
  const initialized = useRef(false)
  const setUser = useAuthStore((state) => state.setUser)
  const setLoading = useAuthStore((state) => state.setLoading)

  useEffect(() => {
    if (initialized.current) {
      return
    }

    initialized.current = true

    const bootstrap = async () => {
      setLoading(true)
      try {
        const response = await api.get<ApiResponse<IUser>>("/auth/me")
        if (!response.data.success) {
          setUser(null)
          router.push(ROUTES.LOGIN)
          return
        }
        if (!response.data.data) {
          setUser(null)
          router.push(ROUTES.LOGIN)
          return
        }
        setUser(response.data.data)
      } catch (error) {
        console.error("Error fetching user data:", error)
        setUser(null)
        router.push(ROUTES.LOGIN)
      } finally {
        setLoading(false)
      }
    }
    void bootstrap()
  }, [router, setUser, setLoading])
  return children
}
