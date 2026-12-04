import { ExpressContextFunctionArgument } from "@as-integrations/express5"
import { verifyToken } from "../../utils/jwt"

export type GraphqlContext = {
  user: string | undefined
  token: string | undefined
  req: ExpressContextFunctionArgument['req']
  res: ExpressContextFunctionArgument['res']
}

export const buildContext = async ({
  req,
  res,
}: ExpressContextFunctionArgument): Promise<GraphqlContext> => {
  const authHeader = req.headers.authorization
  let user: string | undefined
  let token: string | undefined

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1]
    try {
      const payload = verifyToken(token)
      if (payload.type !== "refresh") {
        user = payload.id
      }
    } catch {
      console.warn('Invalid token provided in Authorization header')
    }
  }

  return {
    user,
    token,
    req,
    res
  }
}
