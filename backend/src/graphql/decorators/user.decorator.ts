import { createParameterDecorator, ResolverData } from "type-graphql"
import { GraphqlContext } from "../context"
import { User } from "../../generated/prisma/client"
import { prisma } from "../../../prisma/prisma"
import { unauthenticatedError } from "../../utils/graphql-errors"

export const GqlUser = () => {
  return createParameterDecorator(async ({
    context
  }: ResolverData<GraphqlContext>): Promise<User | null> => {
    if (!context || !context.user) {
      return null
    }

    const user = await prisma.user.findUnique({
      where: {
        id: context.user
      }
    })

    if (!user) {
      throw unauthenticatedError()
    }

    return user
  })
}
