import { LoginInput, RegisterInput } from "../dtos/input/auth.input";
import { prisma } from "../../prisma/prisma";
import { Prisma } from "../generated/prisma/client";
import { UserModel } from "../models/user.model";
import { comparePassword, hashPassword } from "../utils/hash";
import { generateToken } from "../utils/jwt";

export class AuthService {
  async login(data: LoginInput) {
    const user = await prisma.user.findUnique({
      where: {
        email: data.email
      }
    })

    if (!user || !await comparePassword(data.password, user.password)) {
      throw new Error("Invalid email or password")
    }

    return this.generateTokens(user)
  }

  async register(data: RegisterInput) {
    const password = await hashPassword(data.password)

    try {
      const user = await prisma.user.create({
        data: {
          name: data.name,
          email: data.email,
          password,
        }
      })

      return this.generateTokens(user)
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new Error("User already exists")
      }
      throw error
    }
  }

  private generateTokens(user: UserModel) {
    const payload = { id: user.id, email: user.email }

    return {
      token: generateToken(payload, 'access'),
      refreshToken: generateToken(payload, 'refresh'),
      user
    }
  }
}
