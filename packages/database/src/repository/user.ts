import { prisma } from "../client.js"

class UserRepository {
  public async findById(id: string) {
    return await prisma.user.findUnique({
      where: {
        id,
      },
    })
  }
}

export const userRepository = new UserRepository()
