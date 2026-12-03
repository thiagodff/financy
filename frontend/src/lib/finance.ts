import type { Transaction } from "@/types/finance"

const currency = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
})
const date = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "2-digit",
  timeZone: "UTC",
})

export function formatCurrency(value: number) {
  return currency.format(value)
}

export function formatTransactionDate(value: string) {
  return date.format(new Date(value))
}

export function summarizeTransactions(
  transactions: Transaction[],
  today: Date
) {
  let balance = 0
  let income = 0
  let expense = 0
  for (const transaction of transactions) {
    const cents = Math.round(transaction.amount * 100)
    balance += transaction.type === "income" ? cents : -cents
    const transactionDate = new Date(transaction.date)
    if (
      transactionDate.getUTCFullYear() === today.getUTCFullYear() &&
      transactionDate.getUTCMonth() === today.getUTCMonth()
    ) {
      if (transaction.type === "income") income += cents
      else expense += cents
    }
  }
  return {
    balance: balance / 100,
    income: income / 100,
    expense: expense / 100,
  }
}
