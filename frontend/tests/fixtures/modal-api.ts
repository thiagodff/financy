import type { Page } from "@playwright/test"
import type {
  Category,
  Transaction,
  TransactionFilter,
} from "../../src/types/finance"
import { categoriesData } from "./categories-data"
import { transactionsData } from "./transactions-data"

export async function mockModalApi(page: Page) {
  await page.clock.install({ time: new Date("2025-11-30T12:00:00Z") })
  await page.addInitScript(() => {
    const expiresAt = Date.now() + 900_000
    sessionStorage.setItem(
      "financy-auth",
      JSON.stringify({
        version: 0,
        state: {
          session: {
            user: {
              id: "modal-user",
              name: "Conta teste",
              email: "conta@teste.com",
            },
            token: `header.${btoa(JSON.stringify({ exp: expiresAt / 1000 }))}.signature`,
            refreshToken: "refresh",
            rememberMe: false,
            expiresAt,
          },
        },
      })
    )
  })
  const state = {
    categories: structuredClone(categoriesData.getCategories),
    transactions: structuredClone(transactionsData.slice(0, 2)),
    mutations: [] as {
      operationName: string
      variables: { id?: string; data?: Record<string, unknown> }
    }[],
    failSave: false,
    waitSave: Promise.resolve(),
  }
  await page.route("**/graphql", async (route) => {
    const { operationName, variables } = route.request().postDataJSON()
    expectAuthorization(route.request().headers().authorization)
    if (
      operationName.startsWith("Create") ||
      operationName.startsWith("Update")
    ) {
      state.mutations.push({ operationName, variables })
      await state.waitSave
      if (state.failSave)
        return route.fulfill({ json: { errors: [{ message: "Save failed" }] } })
      const data = variables.data
      if (operationName.includes("Category")) {
        const category: Category = {
          id: variables.id ?? "new-category",
          ...data,
          transactionsCount: 0,
          totalAmount: 0,
        }
        state.categories = [
          category,
          ...state.categories.filter((item) => item.id !== category.id),
        ]
        state.transactions = state.transactions.map((item) =>
          item.category?.id === category.id ? { ...item, category } : item
        )
        return route.fulfill({
          json: {
            data: {
              [operationName === "CreateCategory"
                ? "createCategory"
                : "updateCategory"]: { id: category.id },
            },
          },
        })
      }
      const transaction: Transaction = {
        id: variables.id ?? "new-transaction",
        ...data,
        category:
          state.categories.find((item) => item.id === data.categoryId) ?? null,
      }
      state.transactions = [
        transaction,
        ...state.transactions.filter((item) => item.id !== transaction.id),
      ]
      return route.fulfill({
        json: {
          data: {
            [operationName === "CreateTransaction"
              ? "createTransaction"
              : "updateTransaction"]: { id: transaction.id },
          },
        },
      })
    }
    if (operationName.startsWith("Delete")) {
      state.mutations.push({ operationName, variables })
      return route.fulfill({
        json: {
          data: {
            [operationName === "DeleteTransaction"
              ? "deleteTransaction"
              : "deleteCategory"]: true,
          },
        },
      })
    }
    if (operationName === "CategoryOptions")
      return route.fulfill({
        json: { data: { getCategories: state.categories } },
      })
    if (operationName === "Categories")
      return route.fulfill({
        json: {
          data: {
            getCategories: state.categories,
            getTransactions: { totalCount: state.transactions.length },
          },
        },
      })
    if (operationName === "Dashboard") {
      const balance = state.transactions.reduce(
        (total, item) =>
          total + (item.type === "income" ? item.amount : -item.amount),
        0
      )
      return route.fulfill({
        json: {
          data: {
            getCategories: state.categories,
            getTransactions: { items: state.transactions.slice(0, 5) },
            getTransactionsSummary: {
              balance,
              monthlyIncome: 0,
              monthlyExpense: -balance,
            },
          },
        },
      })
    }
    if (operationName === "Transactions") {
      const filter: TransactionFilter = variables.filter
      const filtered = state.transactions.filter((item) => {
        const date = new Date(item.date)
        return (
          (!filter.type || filter.type === item.type) &&
          (!filter.categoryId || filter.categoryId === item.category?.id) &&
          (!filter.search || item.description.includes(filter.search)) &&
          (!filter.month || date.getUTCMonth() + 1 === filter.month) &&
          (!filter.year || date.getUTCFullYear() === filter.year)
        )
      })
      return route.fulfill({
        json: {
          data: {
            getTransactions: {
              items: filtered.slice(
                (filter.page - 1) * filter.pageSize,
                filter.page * filter.pageSize
              ),
              page: filter.page,
              pageSize: filter.pageSize,
              totalCount: filtered.length,
              totalPages: Math.ceil(filtered.length / filter.pageSize),
            },
          },
        },
      })
    }
    throw new Error(`Unexpected operation: ${operationName}`)
  })
  return state
}

function expectAuthorization(value: string | undefined) {
  if (!value?.startsWith("Bearer header."))
    throw new Error("Expected authenticated request")
}
