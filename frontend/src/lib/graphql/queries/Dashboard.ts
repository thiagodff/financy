import { gql, type TypedDocumentNode } from "@apollo/client"
import type { DashboardPageData } from "@/types/finance"

export const GET_DASHBOARD: TypedDocumentNode<
  DashboardPageData,
  { page: number }
> = gql`
  query Dashboard($page: Int!) {
    getTransactions(filter: { page: $page, pageSize: 100 }) {
      page
      pageSize
      totalCount
      totalPages
      items {
        id
        description
        type
        amount
        date
        category {
          id
          title
          icon
          color
        }
      }
    }
    getCategories {
      id
      title
      icon
      color
      transactionsCount
      totalAmount
    }
  }
`
