import { test, expect, type Page } from "@playwright/test"
import { categoriesData } from "./fixtures/categories-data"
import type { CategoriesData } from "../src/types/finance"

async function seedSession(page: Page) {
  await page.addInitScript(() => {
    const expiresAt = Date.now() + 900_000
    sessionStorage.setItem(
      "financy-auth",
      JSON.stringify({
        version: 0,
        state: {
          session: {
            user: {
              id: "categories-user",
              name: "Conta teste",
              email: "conta@teste.com",
            },
            token: `header.${btoa(JSON.stringify({ exp: Math.floor(expiresAt / 1000) }))}.signature`,
            refreshToken: "refresh",
            rememberMe: false,
            expiresAt,
          },
        },
      })
    )
  })
}

async function mockCategories(
  page: Page,
  data: CategoriesData = categoriesData
) {
  await seedSession(page)
  await page.route("**/graphql", async (route) => {
    expect(route.request().postDataJSON().operationName).toBe("Categories")
    expect(route.request().headers().authorization).toMatch(/^Bearer header\./)
    await route.fulfill({ json: { data } })
  })
}

test("categories match requested spacing, real totals and alphabetical cards", async ({
  page,
}) => {
  await mockCategories(page)
  await page.setViewportSize({ width: 1280, height: 1000 })
  await page.goto("/categories")
  const heading = page.getByRole("heading", { name: "Categorias", exact: true })
  const total = page.getByRole("region", {
    name: "Total de categorias",
    exact: true,
  })
  const transactions = page.getByRole("region", {
    name: "Total de transações",
    exact: true,
  })
  const mostUsed = page.getByRole("region", {
    name: "Categoria mais utilizada",
    exact: true,
  })
  await expect(total.locator("p")).toHaveText("8")
  await expect(transactions.locator("p")).toHaveText("27")
  await expect(mostUsed.locator("p")).toHaveText("Alimentação")
  expect((await heading.boundingBox())!.y).toBe(117)
  const pageHeading = heading.locator("..")
  expect(
    (await total.boundingBox())!.y -
      ((await pageHeading.boundingBox())!.y +
        (await pageHeading.boundingBox())!.height)
  ).toBe(32)
  await expect(total).toHaveCSS("padding", "24px")
  await expect(total).toHaveCSS("height", "106px")
  const grid = page.getByRole("region", { name: "Lista de categorias" })
  expect(
    (await grid.boundingBox())!.y -
      ((await total.boundingBox())!.y + (await total.boundingBox())!.height)
  ).toBe(32)
  await expect(grid).toHaveCSS("gap", "16px")
  await expect(grid).toHaveCSS(
    "grid-template-columns",
    "284px 284px 284px 284px"
  )
  await expect(grid.getByRole("article")).toHaveCount(8)
  await expect(grid.getByRole("article").first()).toHaveAccessibleName(
    "Alimentação"
  )
  await expect(grid.getByRole("article").last()).toHaveAccessibleName(
    "Utilidades"
  )
  const food = grid.getByRole("article", { name: "Alimentação", exact: true })
  await expect(food).toHaveCSS("padding", "24px")
  await expect(food).toContainText("Restaurantes, delivery e refeições")
  await expect(food).toContainText("12 itens")
  await expect(
    grid.getByRole("article", { name: "Investimento", exact: true })
  ).toContainText("1 item")
  await expect(
    food.getByRole("button", { name: "Editar Alimentação" })
  ).toBeDisabled()
  await expect(
    food.getByRole("button", { name: "Excluir Alimentação" })
  ).toBeEnabled()
  await expect(
    page.getByRole("button", { name: "Nova categoria" })
  ).toBeDisabled()
  await expect(
    page.getByRole("link", { name: "Categorias", exact: true })
  ).toHaveAttribute("aria-current", "page")
})

test("empty categories have zero counts and no most-used category", async ({
  page,
}) => {
  await mockCategories(page, {
    getCategories: [],
    getTransactions: { totalCount: 1 },
  })
  await page.goto("/categories")
  await expect(
    page.getByRole("region", { name: "Total de categorias" }).locator("p")
  ).toHaveText("0")
  await expect(
    page.getByRole("region", { name: "Total de transações" }).locator("p")
  ).toHaveText("1")
  await expect(
    page.getByRole("region", { name: "Categoria mais utilizada" }).locator("p")
  ).toHaveText("Nenhuma")
  await expect(
    page.getByText("Você ainda não tem categorias cadastradas.")
  ).toBeVisible()
})

test("missing descriptions and zero counts are handled without a false winner", async ({
  page,
}) => {
  await mockCategories(page, {
    getCategories: [
      {
        ...categoriesData.getCategories[0],
        title: "Sem uso",
        description: null,
        transactionsCount: null,
        icon: "unknown",
        color: "unknown",
      },
    ],
    getTransactions: { totalCount: 0 },
  })
  await page.goto("/categories")
  await expect(
    page.getByRole("region", { name: "Categoria mais utilizada" }).locator("p")
  ).toHaveText("Nenhuma")
  await expect(page.getByRole("article", { name: "Sem uso" })).toContainText(
    "Sem descrição"
  )
  await expect(page.getByRole("article", { name: "Sem uso" })).toContainText(
    "0 itens"
  )
})

test("loading and failure can recover with a new request", async ({ page }) => {
  await seedSession(page)
  let finish: () => void = () => {}
  const waiting = new Promise<void>((resolve) => {
    finish = resolve
  })
  await page.route("**/graphql", async (route) => {
    await waiting
    await route.abort()
  })
  await page.goto("/categories")
  await expect(page.getByRole("status")).toHaveText("Carregando categorias...")
  await expect(
    page.getByRole("region", { name: "Total de categorias" })
  ).toHaveCount(0)
  finish()
  await expect(page.getByRole("alert")).toContainText(
    "Não foi possível carregar as categorias."
  )
  await page.unroute("**/graphql")
  await page.route("**/graphql", (route) =>
    route.fulfill({ json: { data: categoriesData } })
  )
  await page.getByRole("button", { name: "Tentar novamente" }).click()
  await expect(page.getByRole("article")).toHaveCount(8)
  await expect(page.getByRole("alert")).toHaveCount(0)
})

test("dashboard manage link opens categories and unauthenticated access redirects", async ({
  page,
}) => {
  await page.goto("/categories")
  await expect(page).toHaveURL(/\/login$/)
  await seedSession(page)
  await page.route("**/graphql", (route) =>
    route.fulfill({
      json: {
        data:
          route.request().postDataJSON().operationName === "Categories"
            ? categoriesData
            : {
                getCategories: [],
                getTransactionsSummary: {
                  balance: 0,
                  monthlyIncome: 0,
                  monthlyExpense: 0,
                },
                getTransactions: {
                  items: [],
                  page: 1,
                  pageSize: 5,
                  totalCount: 0,
                  totalPages: 0,
                },
              },
      },
    })
  )
  await page.goto("/")
  await page.getByRole("link", { name: "Gerenciar", exact: true }).click()
  await expect(page).toHaveURL(/\/categories$/)
  await expect(page.getByRole("article")).toHaveCount(8)
  await page.getByRole("link", { name: "Dashboard", exact: true }).click()
  await page.getByRole("link", { name: "Categorias", exact: true }).click()
  await expect(page).toHaveURL(/\/categories$/)
})

test("categories fit mobile, tablet and 4K screens with a capped content width", async ({
  page,
}) => {
  await mockCategories(page)
  for (const width of [360, 768, 3840]) {
    await page.setViewportSize({ width, height: 1000 })
    await page.goto("/categories")
    await expect(page.getByRole("article")).toHaveCount(8)
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth)
    ).toBe(width)
    const main = (await page.getByRole("main").boundingBox())!
    expect(main.width).toBe(Math.min(1184, width - (width >= 640 ? 96 : 32)))
    expect(main.x).toBe((width - main.width) / 2)
  }
})
