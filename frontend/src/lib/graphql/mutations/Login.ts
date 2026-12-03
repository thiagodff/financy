import { gql, type TypedDocumentNode } from "@apollo/client"
import type { AuthPayload, LoginInput } from "@/types/auth"

export const LOGIN: TypedDocumentNode<
  { login: AuthPayload },
  { data: LoginInput }
> = gql`
  mutation Login($data: LoginInput!) {
    login(data: $data) {
      token
      refreshToken
      user {
        id
        name
        email
        createdAt
        updatedAt
      }
    }
  }
`
