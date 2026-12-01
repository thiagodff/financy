import { createParameterDecorator } from "type-graphql"
import type { GraphqlContext } from "../context"

export function GqlUserId() {
  return createParameterDecorator<GraphqlContext>(({ context }) => context.userId)
}
