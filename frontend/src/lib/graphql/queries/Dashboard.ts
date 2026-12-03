import { gql, type TypedDocumentNode } from "@apollo/client"
import type { DashboardData } from "@/types/finance"

export const GET_DASHBOARD: TypedDocumentNode<DashboardData> = gql`
  query Dashboard {
    getTransactionsSummary {
      balance
      monthlyIncome
      monthlyExpense
    }
    getTransactions(filter: { page: 1, pageSize: 5 }) {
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
