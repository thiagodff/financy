import { gql, type TypedDocumentNode } from "@apollo/client"

export interface CategoryInput {
  title: string
  description?: string
  icon: string
  color: string
}

export const CREATE_CATEGORY: TypedDocumentNode<
  { createCategory: { id: string } },
  { data: CategoryInput }
> = gql`
  mutation CreateCategory($data: CreateCategoryInput!) {
    createCategory(data: $data) {
      id
    }
  }
`

export const UPDATE_CATEGORY: TypedDocumentNode<
  { updateCategory: { id: string } },
  { id: string; data: CategoryInput }
> = gql`
  mutation UpdateCategory($id: String!, $data: UpdateCategoryInput!) {
    updateCategory(id: $id, data: $data) {
      id
    }
  }
`
