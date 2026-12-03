export interface Category {
  id: string
  title: string
  description?: string | null
  icon: string
  color: string
  transactionsCount: number | null
  totalAmount: number | null
}

export interface Transaction {
  id: string
  description: string
  type: "income" | "expense"
  amount: number
  date: string
  category: Pick<Category, "id" | "title" | "icon" | "color"> | null
}

export interface DashboardData {
  getTransactions: Pick<TransactionsPage, "items">
  getCategories: Category[]
  getTransactionsSummary: TransactionsSummary
}

export interface TransactionsSummary {
  balance: number
  monthlyIncome: number
  monthlyExpense: number
}

export interface CategoriesData {
  getCategories: Category[]
  getTransactions: Pick<TransactionsPage, "totalCount">
}

export interface TransactionsPage {
  items: Transaction[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
}

export interface TransactionFilter {
  page: number
  pageSize: number
  search?: string
  type?: Transaction["type"]
  categoryId?: string
  month?: number
  year?: number
}
