import { gql, type TypedDocumentNode } from "@apollo/client"
import type {
  Category,
  TransactionFilter,
  TransactionsPage,
} from "@/types/finance"

export const GET_TRANSACTIONS: TypedDocumentNode<
  { getTransactions: TransactionsPage },
  { filter: TransactionFilter }
> = gql`
  query Transactions($filter: ListTransactionsFilterInput!) {
    getTransactions(filter: $filter) {
      page
      pageSize
      totalCount
      totalPages
      items {
        id
        description
        amount
        type
        date
        category {
          id
          title
          icon
          color
        }
      }
    }
  }
`

export const GET_CATEGORY_OPTIONS: TypedDocumentNode<{
  getCategories: Pick<Category, "id" | "title" | "icon" | "color">[]
}> = gql`
  query CategoryOptions {
    getCategories {
      id
      title
      icon
      color
    }
  }
`
