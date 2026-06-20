import { prisma } from "@repo/db"
import type {
  DbUserCreateInput,
  DbUserUpdateInput,
} from "@repo/shared/types/database/user"

export class UserRepository {
  public async findById(id: string) {
    return prisma.user.findUnique({
      where: { id },
    })
  }

  public async findByEmail(email: string) {
    return prisma.user.findUnique({
      where: {
        email: email.toLowerCase(),
      },
    })
  }

  public async findByUsername(username: string) {
    return prisma.user.findUnique({
      where: {
        username: username.toLowerCase(),
      },
    })
  }

  public async create(data: DbUserCreateInput) {
    return prisma.user.create({
      data: {
        ...data,
        email: data.email?.toLowerCase(),
        username: data.username?.toLowerCase(),
      },
    })
  }

  public async update(id: string, data: DbUserUpdateInput) {
    return prisma.user.update({
      where: { id },
      data,
    })
  }

  public async deactivate(id: string) {
    return prisma.user.update({
      where: { id },
      data: {
        isActive: false,
      },
    })
  }

  public async existsByEmail(email: string) {
    const user = await prisma.user.findUnique({
      where: {
        email: email.toLowerCase(),
      },
      select: {
        id: true,
      },
    })

    return Boolean(user)
  }

  public async existsByUsername(username: string) {
    const user = await prisma.user.findUnique({
      where: {
        username: username.toLowerCase(),
      },
      select: {
        id: true,
      },
    })

    return Boolean(user)
  }
}
