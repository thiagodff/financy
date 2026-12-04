import { prisma } from "../../prisma/prisma";
import { UpdateUserInput } from "../dtos/input/user.input";
import { notFoundError } from "../utils/graphql-errors";

export class UserService {
  async updateUser(id: string, data: UpdateUserInput) {
    const user = await prisma.user.findUnique({
      where: {
        id
      }
    })

    if (!user) {
      throw notFoundError("User not found")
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
      throw notFoundError("User not found")
    }

    return user
  }
}
