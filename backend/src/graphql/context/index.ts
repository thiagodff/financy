import type { ExpressContextFunctionArgument } from "@as-integrations/express5"
import { verifyAccessToken } from "../../utils/jwt"

export type GraphqlContext = {
  userId?: string
}

export async function buildContext({ req }: ExpressContextFunctionArgument): Promise<GraphqlContext> {
  const token = req.headers.authorization?.match(/^Bearer +([^\s]+)$/i)?.[1]
  if (!token) {
    return {}
  }

  try {
    return { userId: verifyAccessToken(token).id }
  } catch {
    return {}
  }
}
