import { ApolloClient, HttpLink, InMemoryCache } from "@apollo/client"
import { SetContextLink } from "@apollo/client/link/context"
import { ErrorLink } from "@apollo/client/link/error"
import { CombinedGraphQLErrors, ServerError } from "@apollo/client/errors"
import { useAuthStore } from "@/stores/auth"

const authLink = new SetContextLink((previousContext) => {
  const session = useAuthStore.getState().session
  const token = session && session.expiresAt > Date.now() ? session.token : null
  return {
    headers: {
      ...previousContext.headers,
      authorization: token ? `Bearer ${token}` : "",
    },
  }
})

const errorLink = new ErrorLink(({ error }) => {
  const unauthorized =
    CombinedGraphQLErrors.is(error) &&
    error.errors.some(
      ({ message, extensions }) =>
        message === "Unauthorized" || extensions?.code === "UNAUTHENTICATED"
    )
  if (unauthorized || (ServerError.is(error) && error.statusCode === 401)) {
    if (useAuthStore.getState().session) void useAuthStore.getState().logout()
  }
})

export const apolloClient = new ApolloClient({
  link: errorLink.concat(authLink).concat(
    new HttpLink({
      uri: import.meta.env.VITE_BACKEND_URL || "/graphql",
    })
  ),
  cache: new InMemoryCache(),
})
