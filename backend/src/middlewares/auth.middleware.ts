import { GraphQLError } from "graphql"
import type { MiddlewareFn } from "type-graphql"
import type { GraphqlContext } from "../graphql/context"

export const isAuth: MiddlewareFn<GraphqlContext> = ({ context }, next) => {
  if (!context.userId) {
    throw new GraphQLError("Unauthorized", { extensions: { code: 'UNAUTHENTICATED' } })
  }

  return next()
}
