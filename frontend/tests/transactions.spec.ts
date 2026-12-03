import { test, expect, type Page } from "@playwright/test"
import { categoriesData } from "./fixtures/categories-data"
import { transactionsData } from "./fixtures/transactions-data"
import type { TransactionFilter, Transaction } from "../src/types/finance"

async function seedSession(page: Page) {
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
              id: "transactions-user",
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
}

async function mockFinance(
  page: Page,
  initial: Transaction[] = transactionsData
) {
  await seedSession(page)
  const state = {
    items: [...initial],
    categories: [...categoriesData.getCategories],
    filters: [] as TransactionFilter[],
    deletions: [] as string[],
    failDelete: false,
    waitDelete: Promise.resolve(),
    failQuery: false,
  }
  await page.route("**/graphql", async (route) => {
    const { operationName, variables } = route.request().postDataJSON()
    expect(route.request().headers().authorization).toMatch(/^Bearer header\./)
    if (operationName === "CategoryOptions")
      return route.fulfill({
        json: { data: { getCategories: state.categories } },
      })
    if (operationName === "Categories")
      return route.fulfill({
        json: {
          data: {
            getCategories: state.categories,
            getTransactions: { totalCount: state.items.length },
          },
        },
      })
    if (
      operationName === "DeleteTransaction" ||
      operationName === "DeleteCategory"
    ) {
      state.deletions.push(variables.id)
      await state.waitDelete
      if (state.failDelete)
        return route.fulfill({
          json: { errors: [{ message: "Failed deletion" }] },
        })
      if (operationName === "DeleteTransaction")
        state.items = state.items.filter((item) => item.id !== variables.id)
      else {
        state.categories = state.categories.filter(
          (category) => category.id !== variables.id
        )
        state.items = state.items.map((item) =>
          item.category?.id === variables.id
            ? { ...item, category: null }
            : item
        )
      }
      return route.fulfill({
        json: {
          data:
            operationName === "DeleteTransaction"
              ? { deleteTransaction: true }
              : { deleteCategory: true },
        },
      })
    }
    expect(operationName).toBe("Transactions")
    if (state.failQuery) return route.abort()
    const filter: TransactionFilter = variables.filter
    state.filters.push(filter)
    const filtered = state.items.filter((item) => {
      const date = new Date(item.date)
      return (
        (!filter.search ||
          item.description
            .toLowerCase()
            .includes(filter.search.toLowerCase())) &&
        (!filter.type || item.type === filter.type) &&
        (!filter.categoryId || item.category?.id === filter.categoryId) &&
        (!filter.year || date.getUTCFullYear() === filter.year) &&
        (!filter.month || date.getUTCMonth() + 1 === filter.month)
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
  })
  return state
}

test("transaction layout, server pagination and disabled future editing match the screen", async ({
  page,
}) => {
  const state = await mockFinance(page)
  await page.setViewportSize({ width: 1280, height: 1100 })
  await page.goto("/transactions")
  await expect(
    page.getByRole("cell", { name: "Jantar no Restaurante", exact: true })
  ).toBeVisible()
  const heading = page.getByRole("heading", { name: "Transações", exact: true })
  const filters = page.getByRole("region", { name: "Filtros de transações" })
  const table = page.getByRole("region", { name: "Transações", exact: true })
  expect((await heading.boundingBox())!.y).toBe(117)
  const titleBlock = (await heading.locator("..").boundingBox())!
  expect(
    (await filters.boundingBox())!.y - titleBlock.y - titleBlock.height
  ).toBe(32)
  await expect(filters).toHaveCSS("padding", "24px")
  expect(
    (await table.boundingBox())!.y -
      (await filters.boundingBox())!.y -
      (await filters.boundingBox())!.height
  ).toBe(32)
  await expect(page.getByRole("row")).toHaveCount(11)
  await expect(
    page.getByText("1 a 10 | 27 resultados", { exact: true })
  ).toBeVisible()
  await expect(
    page.getByRole("button", { name: "Página anterior" })
  ).toBeDisabled()
  await expect(
    page.getByRole("button", { name: "Página 1", exact: true })
  ).toHaveAttribute("aria-current", "page")
  await expect(
    page.getByRole("button", {
      name: "Editar Jantar no Restaurante",
      exact: true,
    })
  ).toBeDisabled()
  await expect(
    page.getByRole("button", { name: "Nova transação" })
  ).toBeDisabled()
  await page.getByRole("button", { name: "Página 3", exact: true }).click()
  await expect(
    page.getByText("21 a 27 | 27 resultados", { exact: true })
  ).toBeVisible()
  await expect(
    page.getByRole("button", { name: "Próxima página" })
  ).toBeDisabled()
  expect(state.filters.at(-1)).toMatchObject({
    page: 3,
    pageSize: 10,
    month: 11,
    year: 2025,
  })
})

test("search and combined filters reset server page and include the requested period", async ({
  page,
}) => {
  const state = await mockFinance(page)
  await page.goto("/transactions")
  await page.getByRole("button", { name: "Página 2", exact: true }).click()
  await page.getByLabel("Buscar", { exact: true }).fill("Jantar")
  await page.clock.fastForward(350)
  await expect(
    page.getByRole("cell", { name: "Jantar no Restaurante", exact: true })
  ).toBeVisible()
  expect(state.filters.at(-1)).toMatchObject({ search: "Jantar", page: 1 })
  await page.getByRole("combobox", { name: "Tipo", exact: true }).click()
  await page.getByRole("option", { name: "Saída", exact: true }).click()
  await page.getByRole("combobox", { name: "Categoria", exact: true }).click()
  await page.getByRole("option", { name: "Alimentação", exact: true }).click()
  await page.getByRole("combobox", { name: "Período", exact: true }).click()
  await page
    .getByRole("option", { name: "Todos os períodos", exact: true })
    .click()
  await expect
    .poll(() => state.filters.at(-1))
    .toEqual({
      search: "Jantar",
      page: 1,
      pageSize: 10,
      type: "expense",
      categoryId: "food",
    })
})

test("delete confirmation supports cancellation, safe focus, error retry and no duplicate request", async ({
  page,
}) => {
  const state = await mockFinance(page)
  await page.goto("/transactions")
  const trigger = page.getByRole("button", {
    name: "Excluir Jantar no Restaurante",
    exact: true,
  })
  await trigger.click()
  const dialog = page.getByRole("alertdialog", { name: "Excluir transação?" })
  await expect(dialog).toContainText("Jantar no Restaurante")
  await expect(dialog.getByRole("button", { name: "Cancelar" })).toBeFocused()
  await dialog.getByRole("button", { name: "Cancelar" }).click()
  await expect(dialog).toHaveCount(0)
  await expect(trigger).toBeFocused()
  expect(state.deletions).toEqual([])
  await trigger.click()
  state.failDelete = true
  await dialog.getByRole("button", { name: "Excluir", exact: true }).click()
  await expect(dialog.getByRole("alert")).toContainText(
    "Não foi possível excluir."
  )
  state.failDelete = false
  let finish: () => void = () => {}
  state.waitDelete = new Promise<void>((resolve) => {
    finish = resolve
  })
  await dialog.getByRole("button", { name: "Excluir", exact: true }).click()
  await expect(
    dialog.getByRole("button", { name: "Excluindo..." })
  ).toBeDisabled()
  await expect(dialog.getByRole("button", { name: "Cancelar" })).toBeDisabled()
  await page.keyboard.press("Escape")
  await expect(dialog).toBeVisible()
  finish()
  await expect(dialog).toHaveCount(0)
  await expect(
    page.getByRole("cell", { name: "Jantar no Restaurante", exact: true })
  ).toHaveCount(0)
  await expect(
    page.getByText("1 a 10 | 26 resultados", { exact: true })
  ).toBeVisible()
  expect(state.deletions).toEqual(["transaction-1", "transaction-1"])
})

test("deleting the only transaction on the last page returns to the preceding page", async ({
  page,
}) => {
  const state = await mockFinance(page, transactionsData.slice(0, 11))
  await page.goto("/transactions")
  await page.getByRole("button", { name: "Página 2", exact: true }).click()
  await page
    .getByRole("button", {
      name: `Excluir ${transactionsData[10].description}`,
      exact: true,
    })
    .click()
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "Excluir", exact: true })
    .click()
  await expect(
    page.getByText("1 a 10 | 10 resultados", { exact: true })
  ).toBeVisible()
  await expect(
    page.getByRole("button", { name: "Página 1", exact: true })
  ).toHaveAttribute("aria-current", "page")
  expect(state.items.length).toBe(10)
})

test("category deletion reuses confirmation and preserves transactions", async ({
  page,
}) => {
  const state = await mockFinance(page)
  await page.goto("/categories")
  await page
    .getByRole("button", { name: "Excluir Alimentação", exact: true })
    .click()
  const dialog = page.getByRole("alertdialog", { name: "Excluir categoria?" })
  await expect(dialog).toContainText(
    "As transações serão preservadas e ficarão sem categoria."
  )
  await dialog.getByRole("button", { name: "Excluir", exact: true }).click()
  await expect(dialog).toHaveCount(0)
  await expect(
    page.getByRole("article", { name: "Alimentação", exact: true })
  ).toHaveCount(0)
  expect(state.items).toHaveLength(27)
  await page.getByRole("link", { name: "Transações", exact: true }).click()
  const row = page.getByRole("row").filter({
    has: page.getByRole("cell", {
      name: "Jantar no Restaurante",
      exact: true,
    }),
  })
  await expect(row).toContainText("Sem categoria")
})

test("empty, loading and error table states allow recovery", async ({
  page,
}) => {
  const state = await mockFinance(page, [])
  state.failQuery = true
  await page.goto("/transactions")
  await expect(page.getByRole("alert")).toContainText(
    "Não foi possível carregar as transações."
  )
  state.failQuery = false
  await page.getByRole("button", { name: "Tentar novamente" }).click()
  await expect(
    page.getByText("Nenhuma transação encontrada para os filtros selecionados.")
  ).toBeVisible()
  await expect(
    page.getByText("0 a 0 | 0 resultados", { exact: true })
  ).toBeVisible()
})

test("mobile table scrolls internally and 4K keeps the 1184px content cap", async ({
  page,
}) => {
  await mockFinance(page)
  for (const width of [360, 3840]) {
    await page.setViewportSize({ width, height: 1000 })
    await page.goto("/transactions")
    await expect(
      page.getByRole("cell", { name: "Jantar no Restaurante", exact: true })
    ).toBeAttached()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth)
    ).toBe(width)
    const main = (await page.getByRole("main").boundingBox())!
    expect(main.width).toBe(Math.min(1184, width - (width >= 640 ? 96 : 32)))
    await page
      .getByRole("button", {
        name: "Excluir Jantar no Restaurante",
        exact: true,
      })
      .click()
    const popup = page.getByRole("alertdialog")
    await expect(popup).toBeVisible()
    expect((await popup.boundingBox())!.width).toBeLessThanOrEqual(
      Math.min(width - 32, 448)
    )
    await popup.getByRole("button", { name: "Cancelar" }).click()
  }
})
