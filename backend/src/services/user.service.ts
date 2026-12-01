import { prisma } from "../../prisma/prisma";
import type { UpdateUserInput } from "../dtos/input/user.input";
import { Prisma } from "../generated/prisma/client";
import { hashPassword } from "../utils/hash";

export class UserService {
  async updateUser(id: string, data: UpdateUserInput) {
    const name = data.name ?? undefined
    const email = data.email ?? undefined
    const password = data.password == null ? undefined : await hashPassword(data.password)

    if (name === undefined && email === undefined && password === undefined) {
      throw new Error("Provide a name, email or password to update")
    }

    try {
      return await prisma.user.update({
        where: { id },
        data: { name, email, password },
      })
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new Error("User already exists")
        }
        if (error.code === 'P2025') {
          throw new Error("User not found")
        }
      }
      throw error
    }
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
