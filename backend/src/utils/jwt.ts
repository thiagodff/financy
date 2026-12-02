import jwt, { Secret, SignOptions } from "jsonwebtoken"

export type JwtPayload = {
  id: string
  email: string
}

export function generateToken(payload: JwtPayload, expiresIn: string = "1d"): string {
  const secret = process.env.JWT_SECRET as unknown as Secret
  let options: SignOptions = {}

  if (expiresIn) {
    options = {
      expiresIn: expiresIn as unknown as NonNullable<SignOptions['expiresIn']>
    }
  }

  return jwt.sign(payload, secret, options)
}

export function verifyToken(token: string): JwtPayload {
  const secret = process.env.JWT_SECRET as unknown as Secret
  return jwt.verify(token, secret) as JwtPayload
}
