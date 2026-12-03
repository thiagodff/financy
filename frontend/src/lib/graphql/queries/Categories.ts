import { gql, type TypedDocumentNode } from "@apollo/client"
import type { CategoriesData } from "@/types/finance"

export const GET_CATEGORIES: TypedDocumentNode<CategoriesData> = gql`
  query Categories {
    getCategories {
      id
      title
      description
      icon
      color
      transactionsCount
      totalAmount
    }
    getTransactions {
      totalCount
    }
  }
`
