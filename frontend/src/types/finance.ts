export interface Category {
  id: string
  title: string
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
  getTransactions: Transaction[]
  getCategories: Category[]
}
