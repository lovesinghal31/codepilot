import { prisma } from "../client.js"

export class UserRepository {
  async createUser(name: string, email: string) {
    return prisma.user.create({
      data: {
        name,
        email,
      },
    })
  }
}
