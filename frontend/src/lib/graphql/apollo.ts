import { ApolloClient, HttpLink, InMemoryCache } from "@apollo/client"
import { SetContextLink } from "@apollo/client/link/context"
import { ErrorLink } from "@apollo/client/link/error"
import { CombinedGraphQLErrors, ServerError } from "@apollo/client/errors"
import { from, switchMap, throwError } from "rxjs"
import { hasValidRefreshToken, useAuthStore } from "@/stores/auth"

function resolveGraphqlUri(rawUrl: string | undefined): string {
  const trimmed = rawUrl?.trim()
  if (!trimmed) return "/graphql"

  try {
    const url = new URL(trimmed)
    if (url.pathname === "/" || url.pathname === "") {
      url.pathname = "/graphql"
    }
    return url.toString()
  } catch {
    return trimmed
  }
}

const authLink = new SetContextLink(async (previousContext) => {
  if (previousContext.skipAuthRefresh) {
    return {
      headers: {
        ...previousContext.headers,
        authorization: "",
      },
    }
  }

  const state = useAuthStore.getState()
  const session = state.session
  let token = session && session.expiresAt > Date.now() ? session.token : null

  if (!token && hasValidRefreshToken(session)) {
    token = await state.refreshSession()
  }

  return {
    headers: {
      ...previousContext.headers,
      authorization: token ? `Bearer ${token}` : "",
    },
  }
})

const errorLink = new ErrorLink(({ error, operation, forward }) => {
  const unauthorized =
    CombinedGraphQLErrors.is(error) &&
    error.errors.some(
      ({ message, extensions }) =>
        message === "Unauthorized" || extensions?.code === "UNAUTHENTICATED"
    )

  if (!unauthorized && !(ServerError.is(error) && error.statusCode === 401)) {
    return
  }

  const context = operation.getContext()
  if (context.skipAuthRefresh) {
    return
  }

  const state = useAuthStore.getState()
  if (!state.session) {
    return
  }

  if (!context.retriedAfterRefresh && hasValidRefreshToken(state.session)) {
    return from(state.refreshSession()).pipe(
      switchMap((token) => {
        if (!token) {
          return throwError(() => error)
        }
        operation.setContext((previous) => ({
          ...previous,
          retriedAfterRefresh: true,
          headers: {
            ...previous.headers,
            authorization: `Bearer ${token}`,
          },
        }))
        return forward(operation)
      })
    )
  }

  void state.logout()
})

export const apolloClient = new ApolloClient({
  link: errorLink.concat(authLink).concat(
    new HttpLink({
      uri: resolveGraphqlUri(import.meta.env.VITE_BACKEND_URL),
    })
  ),
  cache: new InMemoryCache(),
})
