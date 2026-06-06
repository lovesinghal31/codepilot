import { prisma } from "../client.js"

export class UserRepository {
  async createUser(username: string, email: string) {
    return prisma.user.create({
      data: {
        email,
        username,
      },
    })
  }
}
