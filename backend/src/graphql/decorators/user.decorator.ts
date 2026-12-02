import { createParameterDecorator, ResolverData } from "type-graphql"
import { GraphqlContext } from "../context"
import { User } from "../../generated/prisma/client"
import { prisma } from "../../../prisma/prisma"

export const GqlUser = () => {
  return createParameterDecorator(async ({
    context
  }: ResolverData<GraphqlContext>): Promise<User | null> => {
    if (!context || !context.user) {
      return null
    }

    try {
      const user = await prisma.user.findUnique({
        where: {
          id: context.user
        }
      })

      if (!user) {
        throw new Error("User not found")
      }

      return user
    } catch (error) {
      console.log("Error to instance gqlUser", error)
      return null
    }
  })
}
