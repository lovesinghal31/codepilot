import type { Prisma, User } from "@repo/db"

export type DbUser = User
export type DbUserCreateInput = Prisma.UserCreateInput
export type DbUserUpdateInput = Prisma.UserUpdateInput
