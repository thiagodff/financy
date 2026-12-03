import { gql, type TypedDocumentNode } from "@apollo/client"
import type { AuthPayload, RegisterInput } from "@/types/auth"

export const REGISTER: TypedDocumentNode<
  { register: AuthPayload },
  { data: RegisterInput }
> = gql`
  mutation Register($data: RegisterInput!) {
    register(data: $data) {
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
