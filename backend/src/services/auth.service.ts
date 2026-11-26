import { RegisterInput } from "../dtos/input/auth.input";
import { prisma } from "../../prisma/prisma";
import { hashPassword } from "../utils/hash";
import { generateToken } from "../utils/jwt";
import { UserModel } from "../models/user.model";

export class AuthService {
  async register(data: RegisterInput) {
    const existingUser = await prisma.user.findUnique({
      where: {
        email: data.email
      }
    })

    if (existingUser) {
      throw new Error("User already exists")
    }

    const hashedPassword = await hashPassword(data.password)

    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
      }
    })

    return this.generateTokens(user)
  }

  generateTokens(user: UserModel) {
    const token = generateToken({
      id: user.id,
      email: user.email
    }, '15m')

    const refreshToken = generateToken({
      id: user.id,
      email: user.email
    }, '1d')

    return {
      token,
      refreshToken,
      user
    }
  }
}
