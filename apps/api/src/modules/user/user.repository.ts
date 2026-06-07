import { prisma } from "@repo/db"
import type { Prisma, User } from "@repo/db"

export class UserRepository {
  public async findById(id: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: { id },
    })
  }

  public async findByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: {
        email: email.toLowerCase(),
      },
    })
  }

  public async findByUsername(username: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: {
        username: username.toLowerCase(),
      },
    })
  }

  public async create(data: Prisma.UserCreateInput): Promise<User> {
    return prisma.user.create({
      data: {
        ...data,
        email: data.email?.toLowerCase(),
        username: data.username?.toLowerCase(),
      },
    })
  }

  public async update(id: string, data: Prisma.UserUpdateInput): Promise<User> {
    return prisma.user.update({
      where: { id },
      data,
    })
  }

  public async deactivate(id: string): Promise<User> {
    return prisma.user.update({
      where: { id },
      data: {
        isActive: false,
      },
    })
  }

  public async existsByEmail(email: string): Promise<boolean> {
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

  public async existsByUsername(username: string): Promise<boolean> {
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
