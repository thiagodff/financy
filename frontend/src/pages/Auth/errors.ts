import { CombinedGraphQLErrors } from "@apollo/client/errors"

export function authErrorMessage(error: unknown): string {
  if (CombinedGraphQLErrors.is(error)) {
    const messages = error.errors.map(({ message }) => message)
    if (messages.includes("User already exists"))
      return "Já existe uma conta com este e-mail. Faça login para continuar."
    if (
      messages.includes("User not registered") ||
      messages.includes("Invalid password")
    )
      return "E-mail ou senha incorretos. Tente novamente."
    return "Não foi possível concluir. Tente novamente em instantes."
  }
  return "Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente."
}
