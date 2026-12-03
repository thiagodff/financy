import { test, expect, type Page } from "@playwright/test"

const user = {
  id: "profile-user",
  name: "Conta teste",
  email: "conta@teste.com",
  createdAt: "2026-12-02T12:00:00.000Z",
  updatedAt: "2026-12-02T12:00:00.000Z",
}

async function seedSession(page: Page, expiresIn = 900) {
  await page.addInitScript(
    ({ user, expiresIn }) => {
      if (sessionStorage.getItem("profile-test-seeded")) return
      sessionStorage.setItem("profile-test-seeded", "true")
      const expiresAt = Date.now() + expiresIn * 1000
      sessionStorage.setItem(
        "financy-auth",
        JSON.stringify({
          version: 0,
          state: {
            session: {
              user,
              token: `header.${btoa(JSON.stringify({ exp: Math.floor(expiresAt / 1000) }))}.signature`,
              refreshToken: "refresh",
              rememberMe: false,
              expiresAt,
            },
          },
        })
      )
    },
    { user, expiresIn }
  )
}

test("protected profile returns to requested URL after login", async ({
  page,
}) => {
  await page.route("**/graphql", async (route) => {
    const { operationName } = route.request().postDataJSON()
    if (operationName === "GetUser") {
      await route.fulfill({ json: { data: { getUser: user } } })
      return
    }
    const token = `header.${Buffer.from(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 900 })).toString("base64url")}.signature`
    await route.fulfill({
      json: { data: { login: { user, token, refreshToken: "refresh" } } },
    })
  })
  await page.goto("/profile?source=direct")
  await expect(page).toHaveURL(/\/login$/)
  await expect(page.locator("header").getByRole("navigation")).toHaveCount(0)
  await page.getByLabel("E-mail", { exact: true }).fill(user.email)
  await page.getByLabel("Senha", { exact: true }).fill("senha1234")
  await page.getByRole("button", { name: "Entrar", exact: true }).click()
  await expect(page).toHaveURL(/\/profile\?source=direct$/)
  await expect(page.getByRole("heading", { name: user.name })).toBeVisible()
})

test("profile matches dimensions and updates name, avatar and persisted session", async ({
  page,
}) => {
  await seedSession(page)
  let currentUser = user
  let mutations = 0
  await page.route("**/graphql", async (route) => {
    const { operationName, variables } = route.request().postDataJSON()
    if (operationName === "Dashboard") {
      await route.fulfill({
        json: {
          data: {
            getTransactions: {
              items: [],
              page: 1,
              pageSize: 5,
              totalCount: 0,
              totalPages: 0,
            },
            getCategories: [],
            getTransactionsSummary: {
              balance: 0,
              monthlyIncome: 0,
              monthlyExpense: 0,
            },
          },
        },
      })
      return
    }
    expect(route.request().headers().authorization).toMatch(/^Bearer header\./)
    if (operationName === "GetUser") {
      await route.fulfill({ json: { data: { getUser: currentUser } } })
      return
    }
    mutations++
    expect(operationName).toBe("UpdateUser")
    expect(variables).toEqual({ data: { name: "Maria Silva" } })
    currentUser = {
      ...user,
      name: variables.data.name,
      updatedAt: "2026-12-02T13:00:00.000Z",
    }
    await route.fulfill({ json: { data: { updateUser: currentUser } } })
  })
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto("/profile")
  await expect(page.getByLabel("Nome completo")).toBeEnabled()
  await expect(page.locator("header").first()).toHaveCSS("height", "69px")
  const card = page.getByRole("region", { name: "Perfil do usuário" })
  await expect(card).toHaveCSS("padding", "32px")
  await expect(card).toHaveCSS("width", "448px")
  await expect(card).toHaveCSS("height", "609px")
  expect((await card.boundingBox())?.y).toBe(117)
  const nav = page.getByRole("navigation", { name: "Navegação principal" })
  const navBounds = (await nav.boundingBox())!
  expect(navBounds.x + navBounds.width / 2).toBeCloseTo(640, 1)
  await expect(page.getByLabel("E-mail", { exact: true })).toBeDisabled()
  await expect(
    page.getByLabel("E-mail", { exact: true })
  ).toHaveAccessibleDescription("O e-mail não pode ser alterado")
  await page.getByLabel("Nome completo").fill("   ")
  await page.getByRole("button", { name: "Salvar alterações" }).click()
  await expect(page.getByRole("alert")).toHaveText("Informe seu nome completo.")
  expect(mutations).toBe(0)
  await page.getByLabel("Nome completo").fill("  Maria Silva  ")
  await page.getByRole("button", { name: "Salvar alterações" }).click()
  await expect(page.getByRole("status")).toHaveText(
    "Perfil atualizado com sucesso."
  )
  await expect(page.getByRole("heading", { name: "Maria Silva" })).toBeVisible()
  await expect(
    page.locator("header").getByRole("link", { name: "Meu perfil" })
  ).toHaveText("MS")
  await expect(page.getByLabel("Nome completo")).toHaveValue("Maria Silva")
  expect(
    await page.evaluate(
      () =>
        JSON.parse(sessionStorage.getItem("financy-auth")!).state.session.user
          .name
    )
  ).toBe("Maria Silva")
  await page.reload()
  await expect(page.getByLabel("Nome completo")).toHaveValue("Maria Silva")
  await page.getByRole("link", { name: "Dashboard" }).click()
  await page.locator("header").getByRole("link", { name: "Meu perfil" }).click()
  await page.getByRole("button", { name: "Sair da conta" }).click()
  await expect(page).toHaveURL(/\/login$/)
  await page.goBack()
  await expect(page).toHaveURL(/\/login$/)
})

test("profile displays loading and allows retry after failed fetch", async ({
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
  await page.goto("/profile")
  await expect(page.getByRole("status")).toHaveText("Carregando perfil...")
  await expect(
    page.getByRole("button", { name: "Salvar alterações" })
  ).toBeDisabled()
  finish()
  await expect(page.getByRole("alert")).toContainText(
    "Não foi possível carregar seu perfil."
  )
  await page.unroute("**/graphql")
  await page.route("**/graphql", (route) =>
    route.fulfill({ json: { data: { getUser: user } } })
  )
  await page.getByRole("button", { name: "Tentar novamente" }).click()
  await expect(page.getByLabel("Nome completo")).toBeEnabled()
  await expect(page.getByRole("alert")).toHaveCount(0)
})

test("failed save keeps the name available for retry and prevents duplicate requests", async ({
  page,
}) => {
  await seedSession(page)
  let finish: () => void = () => {}
  const waiting = new Promise<void>((resolve) => {
    finish = resolve
  })
  let mutations = 0
  await page.route("**/graphql", async (route) => {
    if (route.request().postDataJSON().operationName === "GetUser") {
      await route.fulfill({ json: { data: { getUser: user } } })
      return
    }
    mutations++
    await waiting
    await route.fulfill({
      json: { errors: [{ message: "Internal server error" }] },
    })
  })
  await page.goto("/profile")
  await page.getByLabel("Nome completo").fill("Nome editado")
  await page.getByRole("button", { name: "Salvar alterações" }).click()
  await expect(page.getByRole("button", { name: "Salvando..." })).toBeDisabled()
  finish()
  await expect(page.getByRole("alert")).toContainText(
    "Não foi possível salvar as alterações."
  )
  await expect(page.getByLabel("Nome completo")).toHaveValue("Nome editado")
  expect(mutations).toBe(1)
})

test("server rejects session and redirects to login", async ({ page }) => {
  await seedSession(page)
  await page.route("**/graphql", (route) =>
    route.fulfill({ json: { errors: [{ message: "Unauthorized" }] } })
  )
  await page.goto("/profile")
  await expect(page).toHaveURL(/\/login$/)
  expect(
    await page.evaluate(() => sessionStorage.getItem("financy-auth"))
  ).toBeNull()
})

test("active session expiry redirects from profile", async ({ page }) => {
  await page.clock.install()
  await seedSession(page)
  await page.route("**/graphql", (route) =>
    route.fulfill({ json: { data: { getUser: user } } })
  )
  await page.goto("/profile")
  await expect(page.getByLabel("Nome completo")).toBeEnabled()
  await page.clock.fastForward(16 * 60 * 1000)
  await expect(page).toHaveURL(/\/login$/)
})

test("mobile header and profile fit the viewport", async ({ page }) => {
  await seedSession(page)
  await page.route("**/graphql", (route) =>
    route.fulfill({ json: { data: { getUser: user } } })
  )
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto("/profile")
  await expect(page.getByLabel("Nome completo")).toBeEnabled()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    360
  )
  await expect(page.locator("header")).toHaveCSS("height", "69px")
  await expect(
    page.getByRole("region", { name: "Perfil do usuário" })
  ).toHaveCSS("padding", "32px")
  await expect(
    page.getByRole("button", { name: "Sair da conta" })
  ).toBeVisible()
})
