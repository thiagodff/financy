import { gql, type TypedDocumentNode } from "@apollo/client"
import type { User } from "@/types/auth"

export const UPDATE_USER: TypedDocumentNode<
  { updateUser: User },
  { data: { name: string } }
> = gql`
  mutation UpdateUser($data: UpdateUserInput!) {
    updateUser(data: $data) {
      id
      name
      email
      createdAt
      updatedAt
    }
  }
`
