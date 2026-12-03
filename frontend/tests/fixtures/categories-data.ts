import type { CategoriesData, Category } from "../../src/types/finance"

function category(
  id: string,
  title: string,
  description: string,
  color: string,
  icon: string,
  transactionsCount: number
): Category {
  return {
    id,
    title,
    description,
    color,
    icon,
    transactionsCount,
    totalAmount: 0,
  }
}

export const categoriesData: CategoriesData = {
  getCategories: [
    category(
      "food",
      "Alimentação",
      "Restaurantes, delivery e refeições",
      "blue",
      "utensils",
      12
    ),
    category(
      "fun",
      "Entretenimento",
      "Cinema, jogos e lazer",
      "pink",
      "ticket",
      2
    ),
    category(
      "investment",
      "Investimento",
      "Aplicações e retornos financeiros",
      "green",
      "piggy-bank",
      1
    ),
    category(
      "market",
      "Mercado",
      "Compras de supermercado e mantimentos",
      "orange",
      "shopping-cart",
      3
    ),
    category(
      "salary",
      "Salário",
      "Renda mensal e bonificações",
      "green",
      "briefcase-business",
      3
    ),
    category(
      "health",
      "Saúde",
      "Medicamentos, consultas e exames",
      "red",
      "heart-pulse",
      0
    ),
    category(
      "transport",
      "Transporte",
      "Gasolina, transporte público e viagens",
      "purple",
      "car-front",
      8
    ),
    category(
      "utilities",
      "Utilidades",
      "Energia, água, internet e telefone",
      "yellow",
      "tool-case",
      7
    ),
  ].reverse(),
  getTransactions: Array.from({ length: 27 }, (_, index) => ({
    id: `transaction-${index}`,
  })),
}
