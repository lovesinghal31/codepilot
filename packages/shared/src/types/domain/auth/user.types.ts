import type { User } from "@repo/db"

export interface IUser {
  id: User["id"]
  email: User["email"]
  username: User["username"]
  displayName: User["displayName"]
  avatarUrl: User["avatarUrl"]
  verified: User["verified"]
  createdAt: User["createdAt"]
}
