import jwt, { type Secret, type SignOptions } from "jsonwebtoken"

export type TokenType = "access" | "refresh"

export type JwtPayload = {
  id: string
  email: string
  type?: TokenType
}

export function getJwtSecret(): Secret {
  const secret = process.env.JWT_SECRET?.trim()

  if (!secret) {
    throw new Error("JWT_SECRET environment variable is required")
  }

  return secret
}

export function generateToken(
  payload: JwtPayload,
  expiresIn: SignOptions["expiresIn"] = "1d"
): string {
  const secret = getJwtSecret()
  const options: SignOptions = {}

  if (expiresIn !== undefined) {
    options.expiresIn = expiresIn
  }

  return jwt.sign(payload, secret, options)
}

export function verifyToken(token: string): JwtPayload {
  const secret = getJwtSecret()
  return jwt.verify(token, secret) as JwtPayload
}
