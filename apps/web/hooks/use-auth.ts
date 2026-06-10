import { useAuthStore } from "@/store/auth.store"

export const useAuth = () => {
  const user = useAuthStore((state) => state.user)
  const isLoading = useAuthStore((state) => state.isLoading)

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
  }
}
