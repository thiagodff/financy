import { prisma } from "../../prisma/prisma";
import { UpdateUserInput } from "../dtos/input/user.input";
import { badUserInputError, notFoundError } from "../utils/graphql-errors";

export class UserService {
  async updateUser(id: string, data: UpdateUserInput) {
    const name = data.name !== undefined ? data.name.trim() : undefined

    if (name !== undefined && !name) {
      throw badUserInputError("Name is required")
    }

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
        name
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
