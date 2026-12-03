import type { Transaction } from "../../src/types/finance"
import { categoriesData } from "./categories-data"

const byId = new Map(
  categoriesData.getCategories.map((category) => [category.id, category])
)
const examples = [
  ["Jantar no Restaurante", "food", 89.5, "expense"],
  ["Posto de Gasolina", "transport", 100, "expense"],
  ["Compras no Mercado", "market", 156.8, "expense"],
  ["Retorno de Investimento", "investment", 340.25, "income"],
  ["Aluguel", "utilities", 1700, "expense"],
  ["Freelance", "salary", 2500, "income"],
  ["Compras Jantar", "market", 150, "expense"],
  ["Cinema", "fun", 88, "expense"],
] as const

export const transactionsData: Transaction[] = Array.from(
  { length: 27 },
  (_, index) => {
    const example = examples[index % examples.length]
    return {
      id: `transaction-${index + 1}`,
      description: index < 8 ? example[0] : `${example[0]} ${index + 1}`,
      type: example[3],
      amount: example[2],
      date: new Date(Date.UTC(2025, 10, 30 - index)).toISOString(),
      category: index === 26 ? null : byId.get(example[1])!,
    }
  }
)
