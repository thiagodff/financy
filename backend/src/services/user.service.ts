import { prisma } from "../../prisma/prisma";
import { UpdateUserInput } from "../dtos/input/user.input";

export class UserService {
  async updateUser(id: string, data: UpdateUserInput) {
    const user = await prisma.user.findUnique({
      where: {
        id
      }
    })

    if (!user) {
      throw new Error("User not found")
    }

    return prisma.user.update({
      where: {
        id: user.id
      },
      data: {
        name: data.name
      }
    })
  }

  async findUser(id: string) {
    const user = await prisma.user.findUnique({
      where: {
        id
      }
    })

    if (!user) {
      throw new Error("User not found")
    }

    return user
  }
}
