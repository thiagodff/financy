import { LoginInput, RegisterInput } from "../dtos/input/auth.input";
import { prisma } from "../../prisma/prisma";
import { comparePassword, hashPassword } from "../utils/hash";
import { generateToken } from "../utils/jwt";
import { UserModel } from "../models/user.model";
import { conflictError, unauthenticatedError } from "../utils/graphql-errors";
import { isUniqueConstraintError } from "../utils/prisma-errors";

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

export class AuthService {
  async login(data: LoginInput) {
    const email = normalizeEmail(data.email)
    const user = await prisma.user.findUnique({
      where: {
        email
      }
    })

    if (!user) {
      throw unauthenticatedError("Invalid credentials")
    }

    const isPasswordValid = await comparePassword(data.password, user.password)

    if (!isPasswordValid) {
      throw unauthenticatedError("Invalid credentials")
    }

    return this.generateTokens(user)
  }

  async register(data: RegisterInput) {
    const email = normalizeEmail(data.email)
    const name = data.name.trim()
    const existingUser = await prisma.user.findUnique({
      where: {
        email
      }
    })

    if (existingUser) {
      throw conflictError("User already exists")
    }

    const hashedPassword = await hashPassword(data.password)

    try {
      const user = await prisma.user.create({
        data: {
          name,
          email,
          password: hashedPassword,
        }
      })

      return this.generateTokens(user)
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        throw conflictError("User already exists")
      }

      throw error
    }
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
