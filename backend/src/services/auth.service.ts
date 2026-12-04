import { LoginInput, RegisterInput } from "../dtos/input/auth.input";
import { prisma } from "../../prisma/prisma";
import { comparePassword, hashPassword } from "../utils/hash";
import { generateToken, verifyToken } from "../utils/jwt";
import { UserModel } from "../models/user.model";
import {
  badUserInputError,
  conflictError,
  unauthenticatedError,
} from "../utils/graphql-errors";
import { isUniqueConstraintError } from "../utils/prisma-errors";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export class AuthService {
  async login(data: LoginInput) {
    const email = normalizeEmail(data.email);
    if (!email || !data.password) {
      throw unauthenticatedError("Invalid credentials");
    }

    const user = await prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (!user) {
      throw unauthenticatedError("Invalid credentials");
    }

    const isPasswordValid = await comparePassword(data.password, user.password);

    if (!isPasswordValid) {
      throw unauthenticatedError("Invalid credentials");
    }

    return this.generateTokens(user);
  }

  async register(data: RegisterInput) {
    const email = normalizeEmail(data.email);
    const name = data.name.trim();

    if (!name) {
      throw badUserInputError("Name is required");
    }

    if (!EMAIL_REGEX.test(email)) {
      throw badUserInputError("Invalid email");
    }

    if (!data.password || data.password.length < MIN_PASSWORD_LENGTH) {
      throw badUserInputError(
        `Password must be at least ${MIN_PASSWORD_LENGTH} characters long`
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (existingUser) {
      throw conflictError("User already exists");
    }

    const hashedPassword = await hashPassword(data.password);

    try {
      const user = await prisma.user.create({
        data: {
          name,
          email,
          password: hashedPassword,
        },
      });

      return this.generateTokens(user);
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        throw conflictError("User already exists");
      }

      throw error;
    }
  }

  async refreshToken(refreshToken: string) {
    const token = refreshToken.trim();
    if (!token) {
      throw unauthenticatedError("Invalid refresh token");
    }

    let payload;
    try {
      payload = verifyToken(token);
    } catch {
      throw unauthenticatedError("Invalid refresh token");
    }

    if (payload.type !== "refresh" || !payload.id) {
      throw unauthenticatedError("Invalid refresh token");
    }

    const user = await prisma.user.findUnique({
      where: {
        id: payload.id,
      },
    });

    if (!user) {
      throw unauthenticatedError("Invalid refresh token");
    }

    return this.generateTokens(user);
  }

  generateTokens(user: UserModel) {
    const token = generateToken(
      {
        id: user.id,
        email: user.email,
        type: "access",
      },
      "15m"
    );

    const refreshToken = generateToken(
      {
        id: user.id,
        email: user.email,
        type: "refresh",
      },
      "1d"
    );

    return {
      token,
      refreshToken,
      user,
    };
  }
}
