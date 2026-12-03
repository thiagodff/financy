export function periodOptions(today: Date) {
  const formatter = new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  })
  return [
    { label: "Todos os períodos", value: "all" },
    ...Array.from({ length: 36 }, (_, index) => {
      const date = new Date(
        Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - index, 1)
      )
      const parts = formatter.formatToParts(date)
      const month = parts.find((part) => part.type === "month")!.value
      const year = date.getUTCFullYear()
      return {
        label: `${month[0].toUpperCase()}${month.slice(1)} / ${year}`,
        value: `${year}-${date.getUTCMonth() + 1}`,
      }
    }),
  ]
}

export function paginationItems(
  page: number,
  total: number
): (number | "ellipsis")[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1)
  const pages = new Set([1, total, page - 1, page, page + 1])
  if (page <= 3) {
    pages.add(2)
    pages.add(3)
    pages.add(4)
  }
  if (page >= total - 2) {
    pages.add(total - 1)
    pages.add(total - 2)
    pages.add(total - 3)
  }
  const sorted = [...pages]
    .filter((value) => value >= 1 && value <= total)
    .sort((a, b) => a - b)
  const result: (number | "ellipsis")[] = []
  sorted.forEach((value, index) => {
    const previous = sorted[index - 1]
    if (previous && value - previous === 2) result.push(previous + 1)
    else if (previous && value - previous > 2) result.push("ellipsis")
    result.push(value)
  })
  return result
}
