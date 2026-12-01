import type { LoginInput, RegisterInput } from "../dtos/input/auth.input";
import { prisma } from "../../prisma/prisma";
import type { UserModel } from "../models/user.model";
import { comparePassword } from "../utils/hash";
import { generateToken } from "../utils/jwt";
import { UserService } from "./user.service";

export class AuthService {
  private userService = new UserService()

  async login(data: LoginInput) {
    const user = await prisma.user.findUnique({
      where: {
        email: data.email
      }
    })

    if (!user) {
      throw new Error("Invalid email or password")
    }

    const passwordMatches = await comparePassword(data.password, user.password)
    if (!passwordMatches) {
      throw new Error("Invalid email or password")
    }

    return this.generateTokens(user)
  }

  async register(data: RegisterInput) {
    const user = await this.userService.createUser(data)
    return this.generateTokens(user)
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
