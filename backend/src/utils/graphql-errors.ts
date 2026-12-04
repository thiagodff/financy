import { GraphQLError } from "graphql"

export const GRAPHQL_ERROR_CODE = {
  UNAUTHENTICATED: "UNAUTHENTICATED",
  BAD_USER_INPUT: "BAD_USER_INPUT",
  NOT_FOUND: "NOT_FOUND",
  CONFLICT: "CONFLICT",
} as const

export type GraphQLErrorCode =
  (typeof GRAPHQL_ERROR_CODE)[keyof typeof GRAPHQL_ERROR_CODE]

export function createGraphQLError(message: string, code: GraphQLErrorCode) {
  return new GraphQLError(message, {
    extensions: { code },
  })
}

export function unauthenticatedError(message = "Unauthorized") {
  return createGraphQLError(message, GRAPHQL_ERROR_CODE.UNAUTHENTICATED)
}

export function badUserInputError(message: string) {
  return createGraphQLError(message, GRAPHQL_ERROR_CODE.BAD_USER_INPUT)
}

export function notFoundError(message: string) {
  return createGraphQLError(message, GRAPHQL_ERROR_CODE.NOT_FOUND)
}

export function conflictError(message: string) {
  return createGraphQLError(message, GRAPHQL_ERROR_CODE.CONFLICT)
}
