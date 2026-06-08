import { cookies } from "next/headers"

export async function getUser() {
  const cookieStore = await cookies()

  const token = cookieStore.get("codepilot_session")?.value

  if (!token) return null

  const response = await fetch("http://localhost:8080/api/auth/me", {
    headers: {
      Cookie: `codepilot_session=${token}`,
    },
  })

  if (!response.ok) {
    return null
  }

  const data = await response.json()
  return data.data as IUser
}

interface IUser {
  id: string
  email: string | null
  username: string | null
  displayName: string | null
  avatarUrl: string | null
  verified: boolean
  createdAt: string
}
