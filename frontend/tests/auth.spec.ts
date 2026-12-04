import { test, expect, type Page } from "@playwright/test"

const user = {
  id: "user-1",
  name: "Conta Teste",
  email: "conta@teste.com",
  createdAt: "2026-12-02T12:00:00.000Z",
  updatedAt: "2026-12-02T12:00:00.000Z",
}

function makeJwt(seconds: number) {
  const claims = Buffer.from(
    JSON.stringify({ exp: Math.floor(Date.now() / 1000) + seconds })
  ).toString("base64url")
  return `header.${claims}.signature`
}

function payload(seconds = 900, refreshToken = "refresh-token") {
  return {
    user,
    token: makeJwt(seconds),
    refreshToken,
  }
}

async function fillLogin(page: Page) {
  await page.getByLabel("E-mail", { exact: true }).fill("conta@teste.com")
  await page.getByLabel("Senha", { exact: true }).fill("senha1234")
}

test("auth screens match Figma geometry and support navigation and password visibility", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto("/login")
  await page.evaluate(() => document.fonts.ready)
  await expect(page.locator("section")).toHaveCSS("width", "448px")
  await expect(page.locator("section")).toHaveCSS("height", "582px")
  await expect(page.getByRole("img", { name: "Financy" })).toHaveCSS(
    "width",
    "134px"
  )
  await expect(page.locator("section")).toHaveCSS(
    "background-color",
    "rgb(255, 255, 255)"
  )
  await page.getByRole("button", { name: "Mostrar senha" }).click()
  await expect(page.getByLabel("Senha", { exact: true })).toHaveAttribute(
    "type",
    "text"
  )
  await page.getByRole("button", { name: "Ocultar senha" }).click()
  await expect(page.getByLabel("Senha", { exact: true })).toHaveAttribute(
    "type",
    "password"
  )
  await page.getByRole("button", { name: "Recuperar senha" }).click()
  await expect(page.getByRole("status")).toContainText(
    "ainda não está disponível"
  )
  await page.getByRole("link", { name: "Criar conta" }).click()
  await expect(page).toHaveURL(/\/signup$/)
  await expect(page.locator("section")).toHaveCSS("height", "662px")
  await expect(
    page.getByLabel("Senha", { exact: true })
  ).toHaveAccessibleDescription("A senha deve ter no mínimo 8 caracteres")
  await page.getByRole("link", { name: "Fazer login" }).click()
  await expect(page).toHaveURL(/\/login$/)
})

for (const remember of [false, true]) {
  test(`login persists in ${remember ? "local" : "session"} storage and logout clears credentials`, async ({
    page,
  }) => {
    const auth = payload()
    await page.route("**/graphql", async (route) => {
      if (route.request().postDataJSON().operationName === "Dashboard") {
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
      if (route.request().postDataJSON().operationName === "GetUser") {
        await route.fulfill({ json: { data: { getUser: user } } })
        return
      }
      const request = route.request().postDataJSON()
      expect(request.operationName).toBe("Login")
      expect(request.variables).toEqual({
        data: { email: user.email, password: "senha1234" },
      })
      await route.fulfill({ json: { data: { login: auth } } })
    })
    await page.goto("/")
    await fillLogin(page)
    if (remember) await page.getByLabel("Lembrar-me").check()
    await page.getByRole("button", { name: "Entrar", exact: true }).click()
    await expect(
      page.getByRole("heading", { name: "Dashboard", exact: true })
    ).toBeVisible()
    const saved = await page.evaluate(
      (remember) => ({
        chosen: (remember ? localStorage : sessionStorage).getItem(
          "financy-auth"
        ),
        other: (remember ? sessionStorage : localStorage).getItem(
          "financy-auth"
        ),
      }),
      remember
    )
    expect(JSON.parse(saved.chosen!).state.session.token).toBe(auth.token)
    expect(saved.chosen).not.toContain("senha1234")
    expect(saved.other).toBeNull()
    await page.reload()
    await expect(
      page.getByRole("heading", { name: "Dashboard", exact: true })
    ).toBeVisible()
    await page.goto("/login")
    await expect(page).toHaveURL("/")
    await page
      .getByRole("navigation")
      .getByRole("link", { name: "Dashboard" })
      .click()
    await page
      .locator("header")
      .getByRole("link", { name: "Meu perfil" })
      .click()
    await expect(page.getByRole("heading", { name: user.name })).toBeVisible()
    await page.getByRole("button", { name: "Sair da conta" }).click()
    await expect(page).toHaveURL(/\/login$/)
    expect(
      await page.evaluate(() => [
        localStorage.getItem("financy-auth"),
        sessionStorage.getItem("financy-auth"),
      ])
    ).toEqual([null, null])
  })
}

test("signup validates password length and submits RegisterInput", async ({
  page,
}) => {
  let requests = 0
  await page.route("**/graphql", async (route) => {
    if (route.request().postDataJSON().operationName === "Dashboard") {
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
    requests++
    const request = route.request().postDataJSON()
    expect(request.operationName).toBe("Register")
    expect(request.variables.data).toEqual({
      name: user.name,
      email: user.email,
      password: "senha1234",
    })
    await route.fulfill({ json: { data: { register: payload() } } })
  })
  await page.goto("/signup")
  await page.getByLabel("Nome completo").fill("  Conta Teste  ")
  await page.getByLabel("E-mail", { exact: true }).fill(user.email)
  await page.getByLabel("Senha", { exact: true }).fill("short")
  await page.getByRole("button", { name: "Cadastrar", exact: true }).click()
  expect(requests).toBe(0)
  await page.getByLabel("Senha", { exact: true }).fill("senha1234")
  await page.getByRole("button", { name: "Cadastrar", exact: true }).click()
  await expect(
    page.getByRole("heading", { name: "Dashboard", exact: true })
  ).toBeVisible()
  expect(requests).toBe(1)
})

test("login handles backend and network errors and prevents duplicate submission", async ({
  page,
}) => {
  let requests = 0
  let finish: () => void = () => {}
  const pending = new Promise<void>((resolve) => {
    finish = resolve
  })
  await page.route("**/graphql", async (route) => {
    requests++
    await pending
    await route.fulfill({
      json: {
        errors: [
          {
            message: "Invalid credentials",
            extensions: { code: "UNAUTHENTICATED" },
          },
        ],
      },
    })
  })
  await page.goto("/login")
  await fillLogin(page)
  await page.getByRole("button", { name: "Entrar", exact: true }).click()
  await expect(page.getByRole("button", { name: "Entrando..." })).toBeDisabled()
  await expect(page.getByLabel("E-mail", { exact: true })).toBeDisabled()
  finish()
  await expect(page.getByRole("alert")).toHaveText(
    "E-mail ou senha incorretos. Tente novamente."
  )
  expect(requests).toBe(1)
  await page.unroute("**/graphql")
  await page.route("**/graphql", (route) => route.abort())
  await page.getByRole("button", { name: "Entrar", exact: true }).click()
  await expect(page.getByRole("alert")).toContainText(
    "Não foi possível conectar ao servidor"
  )
})

test("duplicate email is translated and does not create a session", async ({
  page,
}) => {
  await page.route("**/graphql", (route) =>
    route.fulfill({
      json: {
        errors: [
          {
            message: "User already exists",
            extensions: { code: "CONFLICT" },
          },
        ],
      },
    })
  )
  await page.goto("/signup")
  await page.getByLabel("Nome completo").fill(user.name)
  await fillLogin(page)
  await page.getByRole("button", { name: "Cadastrar", exact: true }).click()
  await expect(page.getByRole("alert")).toContainText(
    "Já existe uma conta com este e-mail"
  )
  await expect(page).toHaveURL(/\/signup$/)
})

test("expired persisted session returns to login", async ({ page }) => {
  await page.goto("/login")
  await page.evaluate(
    (auth) =>
      localStorage.setItem(
        "financy-auth",
        JSON.stringify({
          state: {
            session: {
              ...auth,
              expiresAt: Date.now() - 1000,
              rememberMe: true,
            },
          },
          version: 0,
        })
      ),
    payload(-10)
  )
  await page.goto("/")
  await expect(page).toHaveURL(/\/login$/)
})

test("expired access token refreshes automatically when refresh token is valid", async ({
  page,
}) => {
  const initialRefreshToken = makeJwt(86400)
  const refreshed = payload(900, makeJwt(86400))
  let refreshCalls = 0
  let dashboardAuthHeader = ""

  await page.route("**/graphql", async (route) => {
    const request = route.request().postDataJSON()
    if (request.operationName === "RefreshToken") {
      refreshCalls++
      expect(request.variables).toEqual({
        data: { refreshToken: initialRefreshToken },
      })
      await route.fulfill({ json: { data: { refreshToken: refreshed } } })
      return
    }
    if (request.operationName === "Dashboard") {
      dashboardAuthHeader = route.request().headers().authorization ?? ""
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
    await route.abort()
  })

  await page.goto("/login")
  await page.evaluate(
    (auth) =>
      localStorage.setItem(
        "financy-auth",
        JSON.stringify({
          state: {
            session: {
              ...auth,
              expiresAt: Date.now() - 1000,
              refreshExpiresAt: Date.now() + 86400 * 1000,
              rememberMe: true,
            },
          },
          version: 0,
        })
      ),
    payload(-10, initialRefreshToken)
  )

  await page.goto("/")
  await expect(page.getByText("Saldo total")).toBeVisible()
  expect(refreshCalls).toBe(1)
  expect(dashboardAuthHeader).toBe(`Bearer ${refreshed.token}`)
  const saved = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("financy-auth")!)
  )
  expect(saved.state.session.token).toBe(refreshed.token)
  expect(saved.state.session.rememberMe).toBe(true)
})

test("unauthenticated response refreshes token and retries failed query", async ({
  page,
}) => {
  const initialRefreshToken = makeJwt(86400)
  const initial = payload(900, initialRefreshToken)
  const refreshed = payload(900, makeJwt(86400))
  let dashboardCalls = 0
  let refreshCalls = 0

  await page.route("**/graphql", async (route) => {
    const request = route.request().postDataJSON()
    if (request.operationName === "RefreshToken") {
      refreshCalls++
      await route.fulfill({ json: { data: { refreshToken: refreshed } } })
      return
    }
    if (request.operationName === "Dashboard") {
      dashboardCalls++
      if (dashboardCalls === 1) {
        await route.fulfill({
          json: {
            errors: [
              {
                message: "Unauthorized",
                extensions: { code: "UNAUTHENTICATED" },
              },
            ],
          },
        })
        return
      }
      expect(route.request().headers().authorization).toBe(
        `Bearer ${refreshed.token}`
      )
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
    await route.abort()
  })

  await page.goto("/login")
  await page.evaluate(
    (auth) =>
      sessionStorage.setItem(
        "financy-auth",
        JSON.stringify({
          state: {
            session: {
              ...auth,
              expiresAt: Date.now() + 900 * 1000,
              refreshExpiresAt: Date.now() + 86400 * 1000,
              rememberMe: false,
            },
          },
          version: 0,
        })
      ),
    initial
  )

  await page.goto("/")
  await expect(page.getByText("Saldo total")).toBeVisible()
  expect(refreshCalls).toBe(1)
  expect(dashboardCalls).toBe(2)
})

test("mobile auth fits the viewport with accessible controls", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 })
  for (const route of ["/login", "/signup"]) {
    await page.goto(route)
    await expect(page.getByRole("heading")).toBeVisible()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth)
    ).toBe(360)
    await expect(page.getByRole("link")).toBeVisible()
  }
})
