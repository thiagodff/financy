import { gql, type TypedDocumentNode } from "@apollo/client"
import type { AuthPayload } from "@/types/auth"

export const REFRESH_TOKEN: TypedDocumentNode<
  { refreshToken: AuthPayload },
  { data: { refreshToken: string } }
> = gql`
  mutation RefreshToken($data: RefreshTokenInput!) {
    refreshToken(data: $data) {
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
