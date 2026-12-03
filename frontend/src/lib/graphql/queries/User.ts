import { gql, type TypedDocumentNode } from "@apollo/client"
import type { User } from "@/types/auth"

export const GET_USER: TypedDocumentNode<{ getUser: User }> = gql`
  query GetUser {
    getUser {
      id
      name
      email
      createdAt
      updatedAt
    }
  }
`
