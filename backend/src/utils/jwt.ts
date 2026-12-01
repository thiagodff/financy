import jwt, { type SignOptions } from "jsonwebtoken"

const configuredSecret = process.env.JWT_SECRET
if (!configuredSecret) {
  throw new Error("JWT_SECRET must be configured")
}
const secret = configuredSecret

const tokenOptions = {
  access: { audience: 'financy:access', expiresIn: '15m' },
  refresh: { audience: 'financy:refresh', expiresIn: '1d' },
} satisfies Record<string, SignOptions>

export type JwtPayload = {
  id: string
  email: string
}

export function generateToken(payload: JwtPayload, purpose: keyof typeof tokenOptions): string {
  return jwt.sign(payload, secret, { algorithm: 'HS256', ...tokenOptions[purpose] })
}

export function verifyAccessToken(token: string): JwtPayload {
  const payload = jwt.verify(token, secret, {
    algorithms: ['HS256'],
    audience: tokenOptions.access.audience,
  })

  if (typeof payload === 'string' || typeof payload.id !== 'string' || typeof payload.email !== 'string') {
    throw new Error("Invalid access token payload")
  }

  return { id: payload.id, email: payload.email }
}
