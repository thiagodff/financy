import { prisma } from "../../prisma/prisma";
import { CreateUserInput, UpdateUserInput } from "../dtos/input/user.input";
import { hashPassword } from "../utils/hash";

export class UserService {
  async createUser(data: CreateUserInput) {
    const existingUser = await prisma.user.findUnique({
      where: {
        email: data.email
      }
    })

    if (existingUser) {
      throw new Error("User already exists")
    }

    const hashedPassword = await hashPassword(data.password)

    return prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword
      }
    })
  }

  async updateUser(id: string, data: UpdateUserInput) {
    const user = await prisma.user.findUnique({
      where: {
        id
      }
    })

    if (!user) {
      throw new Error("User not found")
    }

    if (data.email && data.email !== user.email) {
      const existingUser = await prisma.user.findUnique({
        where: {
          email: data.email
        }
      })

      if (existingUser) {
        throw new Error("User already exists")
      }
    }

    const hashedPassword = data.password ? await hashPassword(data.password) : undefined

    return prisma.user.update({
      where: {
        id: user.id
      },
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword
      }
    })
  }

  async deleteUser(id: string) {
    const user = await prisma.user.findUnique({
      where: {
        id
      }
    })

    if (!user) {
      throw new Error("User not found")
    }

    await prisma.user.delete({
      where: {
        id
      }
    })

    return true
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

  async listUsers() {
    return prisma.user.findMany({
      orderBy: {
        name: "asc"
      }
    })
  }
}
