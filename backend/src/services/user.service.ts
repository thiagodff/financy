import { prisma } from "../../prisma/prisma";
import type { CreateUserInput, UpdateUserInput } from "../dtos/input/user.input";
import { hashPassword } from "../utils/hash";

export class UserService {
  async createUser(data: CreateUserInput) {
    await this.ensureEmailAvailable(data.email)
    const password = await hashPassword(data.password)

    return prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password
      }
    })
  }

  async updateUser(id: string, data: UpdateUserInput) {
    const user = await this.findUser(id)
    const { name, email, password } = data

    if (name == null && email == null && password == null) {
      throw new Error("Provide a name, email or password to update")
    }

    if (email != null && email !== user.email) {
      await this.ensureEmailAvailable(email)
    }

    const hashedPassword = password == null ? undefined : await hashPassword(password)

    return prisma.user.update({
      where: { id: user.id },
      data: {
        name: name ?? undefined,
        email: email ?? undefined,
        password: hashedPassword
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

  private async ensureEmailAvailable(email: string) {
    const user = await prisma.user.findUnique({ where: { email } })

    if (user) {
      throw new Error("User already exists")
    }
  }
}
