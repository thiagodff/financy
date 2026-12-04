import { MiddlewareFn } from "type-graphql";
import { GraphqlContext } from "../graphql/context";
import { unauthenticatedError } from "../utils/graphql-errors";

export const isAuth: MiddlewareFn<GraphqlContext> = async ({ context }, next) => {
  if (!context.user) {
    throw unauthenticatedError()
  }

  return next()
}
