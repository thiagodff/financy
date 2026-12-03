import { gql, type TypedDocumentNode } from "@apollo/client"

export const DELETE_TRANSACTION: TypedDocumentNode<
  { deleteTransaction: boolean },
  { id: string }
> = gql`
  mutation DeleteTransaction($id: String!) {
    deleteTransaction(id: $id)
  }
`

export const DELETE_CATEGORY: TypedDocumentNode<
  { deleteCategory: boolean },
  { id: string }
> = gql`
  mutation DeleteCategory($id: String!) {
    deleteCategory(id: $id)
  }
`
