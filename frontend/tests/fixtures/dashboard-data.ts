import type { DashboardData, Transaction } from "../../src/types/finance"

export type DashboardFixture = Omit<
  DashboardData,
  "getTransactions" | "getTransactionsSummary"
> & {
  getTransactions: Transaction[]
  getTransactionsSummary?: DashboardData["getTransactionsSummary"]
}

export const dashboardData: DashboardFixture = {
  getTransactionsSummary: {
    balance: 12847.32,
    monthlyIncome: 4590.25,
    monthlyExpense: 346.3,
  },
  getCategories: [
    {
      id: "food",
      title: "Alimentação",
      color: "blue",
      icon: "utensils",
      transactionsCount: 12,
      totalAmount: 542.3,
    },
    {
      id: "transport",
      title: "Transporte",
      color: "purple",
      icon: "car-front",
      transactionsCount: 8,
      totalAmount: 385.5,
    },
    {
      id: "market",
      title: "Mercado",
      color: "orange",
      icon: "shopping-cart",
      transactionsCount: 3,
      totalAmount: 298.75,
    },
    {
      id: "fun",
      title: "Entretenimento",
      color: "pink",
      icon: "ticket",
      transactionsCount: 2,
      totalAmount: 186.2,
    },
    {
      id: "utilities",
      title: "Utilidades",
      color: "yellow",
      icon: "zap",
      transactionsCount: 7,
      totalAmount: 245.8,
    },
  ],
  getTransactions: [],
}

const incomeCategory = {
  id: "salary",
  title: "Receita",
  color: "green",
  icon: "briefcase-business",
}
const investmentCategory = {
  id: "investment",
  title: "Investimento",
  color: "green",
  icon: "piggy-bank",
}
const transaction = (
  id: string,
  description: string,
  amount: number,
  type: Transaction["type"],
  date: string,
  category: Transaction["category"]
): Transaction => ({
  id,
  description,
  amount,
  type,
  date: `${date}T00:00:00.000Z`,
  category,
})

dashboardData.getTransactions = [
  transaction(
    "market",
    "Compras no Mercado",
    156.8,
    "expense",
    "2025-12-02",
    dashboardData.getCategories[2]
  ),
  transaction(
    "old",
    "Receita anterior",
    603.37,
    "income",
    "2025-11-15",
    incomeCategory
  ),
  transaction(
    "salary",
    "Pagamento de Salário",
    4250,
    "income",
    "2025-12-05",
    incomeCategory
  ),
  transaction(
    "dinner",
    "Jantar no Restaurante",
    89.5,
    "expense",
    "2025-12-04",
    dashboardData.getCategories[0]
  ),
  transaction(
    "year",
    "Receita do ano anterior",
    8000,
    "income",
    "2024-12-01",
    incomeCategory
  ),
  transaction(
    "gas",
    "Posto de Gasolina",
    100,
    "expense",
    "2025-12-03",
    dashboardData.getCategories[1]
  ),
  transaction(
    "investment",
    "Retorno de Investimento",
    340.25,
    "income",
    "2025-12-01",
    investmentCategory
  ),
]

export function dashboardResponse(data: DashboardFixture) {
  return {
    ...data,
    getTransactionsSummary: data.getTransactionsSummary ?? {
      balance: 0,
      monthlyIncome: 0,
      monthlyExpense: 0,
    },
    getTransactions: {
      items: [...data.getTransactions]
        .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
        .slice(0, 5),
    },
  }
}
