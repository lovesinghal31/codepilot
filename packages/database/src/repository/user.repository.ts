import { prisma } from "../client.js"
import { Prisma } from "../generated/prisma/client.js"
import { normalizeNullable } from "../helpers/utils.js"

class UserRepository {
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

  public async create(data: Prisma.UserCreateInput) {
    return prisma.user.create({
      data: {
        ...data,
        email: normalizeNullable(data.email),
        username: normalizeNullable(data.username),
      },
    })
  }

  public async update(id: string, data: Prisma.UserUpdateInput) {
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

export const userRepository = new UserRepository()
