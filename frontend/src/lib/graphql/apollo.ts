import { ApolloClient, HttpLink, InMemoryCache } from "@apollo/client"
import { SetContextLink } from "@apollo/client/link/context"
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

export const apolloClient = new ApolloClient({
  link: authLink.concat(
    new HttpLink({
      uri: import.meta.env.VITE_BACKEND_URL || "/graphql",
    })
  ),
  cache: new InMemoryCache(),
})
