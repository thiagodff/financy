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
