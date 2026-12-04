import { CombinedGraphQLErrors } from "@apollo/client/errors"

export function authErrorMessage(error: unknown): string {
  if (CombinedGraphQLErrors.is(error)) {
    const codes = error.errors.map(({ extensions }) => extensions?.code)
    const messages = error.errors.map(({ message }) => message)
    if (
      codes.includes("CONFLICT") ||
      messages.includes("User already exists")
    )
      return "Já existe uma conta com este e-mail. Faça login para continuar."
    if (
      codes.includes("UNAUTHENTICATED") ||
      messages.includes("Invalid credentials") ||
      messages.includes("User not registered") ||
      messages.includes("Invalid password")
    )
      return "E-mail ou senha incorretos. Tente novamente."
    return "Não foi possível concluir. Tente novamente em instantes."
  }
  return "Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente."
}
