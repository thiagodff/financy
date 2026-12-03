import { test, expect, type Page } from "@playwright/test"
import { dashboardData, dashboardResponse } from "./fixtures/dashboard-data"
import {
  summarizeTransactions,
  formatTransactionDate,
} from "../src/lib/finance"
import type { DashboardData } from "../src/types/finance"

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
              id: "dashboard-user",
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

async function mockDashboard(page: Page, data: DashboardData = dashboardData) {
  await page.clock.install({ time: new Date("2025-12-05T12:00:00Z") })
  await seedSession(page)
  await page.route("**/graphql", async (route) => {
    const request = route.request().postDataJSON()
    expect(request.operationName).toBe("Dashboard")
    expect(route.request().headers().authorization).toMatch(/^Bearer header\./)
    await route.fulfill({ json: { data: dashboardResponse(data) } })
  })
}

test("dashboard matches requested spacing and renders real summary and recent items", async ({
  page,
}) => {
  await mockDashboard(page)
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto("/")
  const balance = page.getByRole("region", { name: "Saldo total", exact: true })
  await expect(balance).toContainText(/R\$\s12\.847,32/)
  await expect(
    page.getByRole("region", { name: "Receitas do mês" })
  ).toContainText(/R\$\s4\.590,25/)
  await expect(
    page.getByRole("region", { name: "Despesas do mês" })
  ).toContainText(/R\$\s346,30/)
  await expect(balance).toHaveCSS("padding", "24px")
  await expect(balance).toHaveCSS("gap", "16px")
  await expect(balance).toHaveCSS("height", "118px")
  expect((await balance.boundingBox())!.y).toBe(117)
  const recent = page.getByRole("region", { name: "Transações recentes" })
  const categories = page.getByRole("region", {
    name: "Categorias",
    exact: true,
  })
  expect(
    (await recent.boundingBox())!.y -
      ((await balance.boundingBox())!.y + (await balance.boundingBox())!.height)
  ).toBe(24)
  await expect(recent.locator("div").first()).toHaveCSS("padding", "20px")
  const firstTransaction = recent.getByRole("listitem").first()
  await expect(firstTransaction).toHaveCSS("padding-left", "20px")
  await expect(firstTransaction).toHaveCSS("padding-right", "20px")
  await expect(firstTransaction).toHaveCSS("height", "80px")
  const description = firstTransaction.getByText("Pagamento de Salário", {
    exact: true,
  })
  const date = firstTransaction.locator("time")
  const descriptionBounds = (await description.boundingBox())!
  expect(
    (await date.boundingBox())!.y -
      (descriptionBounds.y + descriptionBounds.height)
  ).toBe(2)
  await expect(firstTransaction).toHaveCSS(
    "grid-template-columns",
    /160px 140px$/
  )
  await expect(categories.getByRole("list")).toHaveCSS("padding", "20px")
  await expect(recent.getByRole("listitem")).toHaveCount(5)
  await expect(recent.getByRole("listitem").first()).toContainText(
    "Pagamento de Salário"
  )
  await expect(recent.getByRole("listitem").last()).toContainText(
    "Retorno de Investimento"
  )
  await expect(
    recent.getByText("Receita anterior", { exact: true })
  ).toHaveCount(0)
  await expect(recent.getByText("05/12/25", { exact: true })).toBeVisible()
  await expect(categories.getByRole("listitem").first()).toContainText(
    /Alimentação12 itensR\$\s542,30/
  )
  await expect(
    page.getByRole("button", { name: "Nova transação", exact: true })
  ).toBeDisabled()
  await expect(
    page.getByRole("link", { name: "Ver todas", exact: true })
  ).toHaveAttribute("href", "/transactions")
  await expect(
    page.getByRole("link", { name: "Gerenciar", exact: true })
  ).toHaveAttribute("href", "/categories")
  await expect(
    page.getByRole("link", { name: "Dashboard", exact: true })
  ).toHaveAttribute("aria-current", "page")
})

test("empty dashboard shows zero totals and clear empty states", async ({
  page,
}) => {
  await mockDashboard(page, { getTransactions: [], getCategories: [] })
  await page.goto("/")
  for (const title of ["Saldo total", "Receitas do mês", "Despesas do mês"]) {
    await expect(
      page.getByRole("region", { name: title, exact: true })
    ).toContainText(/R\$\s0,00/)
  }
  await expect(
    page.getByText("Você ainda não tem transações cadastradas.")
  ).toBeVisible()
  await expect(
    page.getByText("Você ainda não tem categorias cadastradas.")
  ).toBeVisible()
})

test("loading never masquerades as zero totals and failures can be retried", async ({
  page,
}) => {
  await seedSession(page)
  let finish: () => void = () => {}
  const waiting = new Promise<void>((resolve) => {
    finish = resolve
  })
  await page.route("**/graphql", async (route) => {
    await waiting
    await route.abort()
  })
  await page.goto("/")
  await expect(page.getByRole("status")).toHaveText("Carregando dashboard...")
  await expect(page.getByText(/R\$\s0,00/)).toHaveCount(0)
  finish()
  await expect(page.getByRole("alert")).toContainText(
    "Não foi possível carregar o dashboard."
  )
  await page.unroute("**/graphql")
  await page.route("**/graphql", (route) =>
    route.fulfill({ json: { data: dashboardResponse(dashboardData) } })
  )
  await page.getByRole("button", { name: "Tentar novamente" }).click()
  await expect(page.getByRole("region", { name: "Saldo total" })).toBeVisible()
  await expect(page.getByRole("alert")).toHaveCount(0)
})

test("uncategorized items and unknown category metadata have safe fallbacks", async ({
  page,
}) => {
  const data: DashboardData = {
    getTransactions: [{ ...dashboardData.getTransactions[0], category: null }],
    getCategories: [
      {
        ...dashboardData.getCategories[0],
        icon: "unknown",
        color: "unknown",
        totalAmount: null,
        transactionsCount: 1,
      },
    ],
  }
  await mockDashboard(page, data)
  await page.goto("/")
  await expect(page.getByText("Sem categoria", { exact: true })).toBeVisible()
  const category = page
    .getByRole("region", { name: "Categorias", exact: true })
    .getByRole("listitem")
  await expect(category).toContainText("1 item")
  await expect(category).toContainText(/R\$\s0,00/)
  await expect(category.getByText("Alimentação")).toHaveCSS(
    "color",
    "rgb(55, 65, 81)"
  )
})

test("dashboard reflows without horizontal scrolling on mobile and tablet", async ({
  page,
}) => {
  await mockDashboard(page)
  for (const width of [360, 768]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto("/")
    await expect(
      page.getByRole("region", { name: "Saldo total" })
    ).toBeVisible()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth)
    ).toBe(width)
    await expect(
      page
        .getByRole("region", { name: "Saldo total", exact: true })
        .locator("p")
    ).toHaveCSS("height", "32px")
    await expect(
      page.getByRole("region", { name: "Categorias", exact: true })
    ).toBeVisible()
  }
})

test("summary uses cents, complete history and the correct UTC month and year", () => {
  const base = { ...dashboardData.getTransactions[0], category: null }
  const entries = [
    {
      ...base,
      id: "1",
      amount: 0.1,
      type: "income" as const,
      date: "2025-12-01T00:00:00Z",
    },
    {
      ...base,
      id: "2",
      amount: 0.2,
      type: "income" as const,
      date: "2025-12-31T23:59:59Z",
    },
    {
      ...base,
      id: "3",
      amount: 0.4,
      type: "expense" as const,
      date: "2024-12-01T00:00:00Z",
    },
    {
      ...base,
      id: "4",
      amount: 0.5,
      type: "expense" as const,
      date: "2025-11-30T23:59:59Z",
    },
    {
      ...base,
      id: "5",
      amount: 0.1,
      type: "expense" as const,
      date: "2026-01-01T00:00:00Z",
    },
  ]
  expect(
    summarizeTransactions(entries, new Date("2025-12-05T12:00:00Z"))
  ).toEqual({ balance: -0.7, income: 0.3, expense: 0 })
  expect(formatTransactionDate("2025-12-01T00:00:00Z")).toBe("01/12/25")
})

test("dashboard loads every server page and retries without showing an incomplete balance", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2025-12-05T12:00:00Z") })
  await seedSession(page)
  let failSecondPage = true
  const firstPage = Array.from({ length: 100 }, (_, index) => ({
    ...dashboardData.getTransactions[0],
    id: `entry-${index}`,
    amount: 1,
    type: "income",
    date: "2025-12-01T00:00:00.000Z",
  }))
  await page.route("**/graphql", async (route) => {
    const pageNumber = route.request().postDataJSON().variables.page
    if (pageNumber === 2 && failSecondPage) return route.abort()
    await route.fulfill({
      json: {
        data: {
          getCategories: [],
          getTransactions: {
            items:
              pageNumber === 1
                ? firstPage
                : [{ ...firstPage[0], id: "last-entry", amount: 900 }],
            page: pageNumber,
            pageSize: 100,
            totalCount: 101,
            totalPages: 2,
          },
        },
      },
    })
  })
  await page.goto("/")
  await expect(page.getByRole("alert")).toContainText(
    "Não foi possível carregar o dashboard."
  )
  await expect(
    page.getByRole("region", { name: "Saldo total", exact: true })
  ).toHaveCount(0)
  failSecondPage = false
  await page.getByRole("button", { name: "Tentar novamente" }).click()
  await expect(
    page.getByRole("region", { name: "Saldo total", exact: true })
  ).toContainText(/R\$\s1\.000,00/)
  await expect(
    page.getByRole("region", { name: "Receitas do mês", exact: true })
  ).toContainText(/R\$\s1\.000,00/)
})
