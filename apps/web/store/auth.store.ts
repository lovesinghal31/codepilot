import { create } from "zustand"
import type { IUser } from "@repo/shared/types/domain/auth/user.types"

interface AuthState {
  user: IUser | null
  isLoading: boolean
  setUser: (user: IUser | null) => void
  clearUser: () => void
  setLoading: (isLoading: boolean) => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: false,

  setUser: (user) => set({ user }),
  clearUser: () => set({ user: null }),
  setLoading: (isLoading) => set({ isLoading }),
}))
