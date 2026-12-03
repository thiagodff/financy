import { test, expect } from "@playwright/test"
import { mockModalApi } from "./fixtures/modal-api"

test("dashboard opens transaction form, validates BRL payload and refreshes recent transactions", async ({
  page,
}) => {
  const state = await mockModalApi(page)
  await page.goto("/")
  await page
    .getByRole("button", { name: "Nova transação", exact: true })
    .click()
  const modal = page.getByRole("dialog", {
    name: "Nova transação",
    exact: true,
  })
  await expect(modal).toHaveCSS("width", "448px")
  await expect(modal).toHaveCSS("padding", "24px")
  await expect(page.locator('[data-slot="modal-backdrop"]')).toHaveCSS(
    "background-color",
    /^(rgba\(0, 0, 0, 0\.2\)|oklab\(0 0 0 \/ 0\.2\))$/
  )
  await expect(
    modal.getByRole("radio", { name: "Despesa", exact: true })
  ).toBeChecked()
  await modal
    .getByLabel("Descrição", { exact: true })
    .fill("  Almoço no restaurante  ")
  await modal.getByLabel("Data", { exact: true }).fill("2025-11-30")
  await modal.getByLabel("Valor", { exact: true }).fill("1.234,56")
  await modal.getByRole("combobox", { name: "Categoria", exact: true }).click()
  await page.getByRole("option", { name: "Alimentação", exact: true }).click()
  await expect(modal).toBeVisible()
  await modal.getByRole("button", { name: "Salvar", exact: true }).click()
  await expect(modal).toHaveCount(0)
  await expect(
    page.getByText("Almoço no restaurante", { exact: true })
  ).toBeVisible()
  expect(state.mutations[0]).toMatchObject({
    operationName: "CreateTransaction",
    variables: {
      data: {
        description: "Almoço no restaurante",
        date: "2025-11-30T00:00:00.000Z",
        amount: 1234.56,
        type: "expense",
        categoryId: "food",
        idempotencyKey: expect.any(String),
      },
    },
  })
})

test("transaction save errors preserve values and retry uses the same idempotency key", async ({
  page,
}) => {
  const state = await mockModalApi(page)
  await page.goto("/transactions")
  await page
    .getByRole("button", { name: "Nova transação", exact: true })
    .click()
  const modal = page.getByRole("dialog", {
    name: "Nova transação",
    exact: true,
  })
  await modal.getByLabel("Descrição", { exact: true }).fill("Receita teste")
  await modal.getByLabel("Data", { exact: true }).fill("2025-11-30")
  await modal.getByText("Receita", { exact: true }).click()
  await modal.getByRole("button", { name: "Salvar", exact: true }).click()
  await expect(modal.getByRole("alert")).toContainText("valor maior que zero")
  expect(state.mutations).toHaveLength(0)
  await modal.getByLabel("Valor", { exact: true }).fill("250,75")
  state.failSave = true
  await modal.getByRole("button", { name: "Salvar", exact: true }).click()
  await expect(modal.getByRole("alert")).toContainText(
    "Não foi possível salvar a transação."
  )
  await expect(modal.getByLabel("Valor", { exact: true })).toHaveValue("250,75")
  state.failSave = false
  let finish: () => void = () => {}
  state.waitSave = new Promise<void>((resolve) => {
    finish = resolve
  })
  await modal.getByRole("button", { name: "Salvar", exact: true }).click()
  await expect(
    modal.getByRole("button", { name: "Salvando..." })
  ).toBeDisabled()
  await expect(
    modal.getByRole("button", { name: "Fechar modal" })
  ).toBeDisabled()
  finish()
  await expect(modal).toHaveCount(0)
  await expect(
    page.getByRole("cell", { name: "Receita teste", exact: true })
  ).toBeVisible()
  expect(state.mutations).toHaveLength(2)
  expect(state.mutations[0].variables.data?.idempotencyKey).toBe(
    state.mutations[1].variables.data?.idempotencyKey
  )
  expect(state.mutations[1].variables.data).toMatchObject({
    type: "income",
    amount: 250.75,
  })
})

test("transaction editing reuses populated form and can remove the category", async ({
  page,
}) => {
  const state = await mockModalApi(page)
  await page.goto("/transactions")
  await page
    .getByRole("button", { name: "Editar Jantar no Restaurante", exact: true })
    .click()
  const modal = page.getByRole("dialog", {
    name: "Editar transação",
    exact: true,
  })
  await expect(modal.getByLabel("Descrição", { exact: true })).toHaveValue(
    "Jantar no Restaurante"
  )
  await expect(modal.getByLabel("Valor", { exact: true })).toHaveValue("89,50")
  await expect(modal.getByLabel("Data", { exact: true })).toHaveValue(
    "2025-11-30"
  )
  await modal.getByLabel("Descrição", { exact: true }).fill("Jantar atualizado")
  await modal.getByRole("combobox", { name: "Categoria", exact: true }).click()
  await page.getByRole("option", { name: "Sem categoria", exact: true }).click()
  await modal.getByRole("button", { name: "Salvar", exact: true }).click()
  await expect(modal).toHaveCount(0)
  await expect(
    page.getByRole("row").filter({
      has: page.getByRole("cell", { name: "Jantar atualizado", exact: true }),
    })
  ).toContainText("Sem categoria")
  expect(state.mutations[0]).toMatchObject({
    operationName: "UpdateTransaction",
    variables: {
      id: "transaction-1",
      data: { description: "Jantar atualizado", categoryId: null },
    },
  })
})

test("category creation exposes all icon and color choices and refreshes category filters", async ({
  page,
}) => {
  const state = await mockModalApi(page)
  await page.goto("/categories")
  await page
    .getByRole("button", { name: "Nova categoria", exact: true })
    .click()
  const modal = page.getByRole("dialog", {
    name: "Nova categoria",
    exact: true,
  })
  await expect(modal.getByRole("radio")).toHaveCount(23)
  await expect(
    modal.getByRole("radio", { name: "Ícone Trabalho", exact: true })
  ).toBeChecked()
  await expect(
    modal.getByRole("radio", { name: "Cor Verde", exact: true })
  ).toBeChecked()
  await modal.getByLabel("Título", { exact: true }).fill("   ")
  await modal.getByRole("button", { name: "Salvar", exact: true }).click()
  await expect(modal.getByRole("alert")).toContainText(
    "Informe o título da categoria."
  )
  await modal.getByLabel("Título", { exact: true }).fill("  Pets  ")
  await modal
    .getByRole("radio", { name: "Ícone Pets", exact: true })
    .locator("..")
    .click()
  await modal
    .getByRole("radio", { name: "Cor Roxo", exact: true })
    .locator("..")
    .click()
  await modal.getByRole("button", { name: "Salvar", exact: true }).click()
  await expect(modal).toHaveCount(0)
  const card = page.getByRole("article", { name: "Pets", exact: true })
  await expect(card).toBeVisible()
  await expect(card.locator("svg.lucide-paw-print")).toHaveCount(1)
  expect(state.mutations[0]).toMatchObject({
    operationName: "CreateCategory",
    variables: {
      data: {
        title: "Pets",
        description: "",
        icon: "paw-print",
        color: "purple",
      },
    },
  })
  await page.getByRole("link", { name: "Transações", exact: true }).click()
  await page
    .getByRole("button", { name: "Nova transação", exact: true })
    .click()
  await page
    .getByRole("dialog")
    .getByRole("combobox", { name: "Categoria", exact: true })
    .click()
  await expect(
    page.getByRole("option", { name: "Pets", exact: true })
  ).toBeVisible()
})

test("category editing preserves initial selections and can clear the optional description", async ({
  page,
}) => {
  const state = await mockModalApi(page)
  await page.goto("/categories")
  await page
    .getByRole("button", { name: "Editar Alimentação", exact: true })
    .click()
  const modal = page.getByRole("dialog", {
    name: "Editar categoria",
    exact: true,
  })
  await expect(modal.getByLabel("Título", { exact: true })).toHaveValue(
    "Alimentação"
  )
  await expect(
    modal.getByRole("radio", { name: "Ícone Alimentação", exact: true })
  ).toBeChecked()
  await expect(
    modal.getByRole("radio", { name: "Cor Azul", exact: true })
  ).toBeChecked()
  await modal.getByLabel("Título", { exact: true }).fill("Refeições")
  await modal.getByLabel("Descrição", { exact: true }).fill("")
  state.failSave = true
  await modal.getByRole("button", { name: "Salvar", exact: true }).click()
  await expect(modal.getByRole("alert")).toContainText(
    "Não foi possível salvar a categoria."
  )
  state.failSave = false
  await modal.getByRole("button", { name: "Salvar", exact: true }).click()
  await expect(modal).toHaveCount(0)
  await expect(
    page.getByRole("article", { name: "Refeições", exact: true })
  ).toContainText("Sem descrição")
  expect(state.mutations[1]).toMatchObject({
    operationName: "UpdateCategory",
    variables: {
      id: "food",
      data: {
        title: "Refeições",
        description: "",
        icon: "utensils",
        color: "blue",
      },
    },
  })
})

test("all modals close via X or outside click and cancelled drafts reset", async ({
  page,
}) => {
  const state = await mockModalApi(page)
  await page.goto("/categories")
  await page
    .getByRole("button", { name: "Nova categoria", exact: true })
    .click()
  await page
    .getByRole("dialog")
    .getByLabel("Título", { exact: true })
    .fill("Rascunho")
  await page.getByRole("button", { name: "Fechar modal" }).click()
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await page
    .getByRole("button", { name: "Nova categoria", exact: true })
    .click()
  await expect(
    page.getByRole("dialog").getByLabel("Título", { exact: true })
  ).toHaveValue("")
  await page
    .locator('[data-slot="modal-backdrop"]')
    .click({ position: { x: 5, y: 5 }, force: true })
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await page
    .getByRole("button", { name: "Excluir Alimentação", exact: true })
    .click()
  await page
    .locator('[data-slot="modal-backdrop"]')
    .click({ position: { x: 5, y: 5 }, force: true })
  await expect(page.getByRole("alertdialog")).toHaveCount(0)
  await page
    .getByRole("button", { name: "Excluir Alimentação", exact: true })
    .click()
  await page.getByRole("button", { name: "Fechar modal" }).click()
  await expect(page.getByRole("alertdialog")).toHaveCount(0)
  await page.getByRole("link", { name: "Transações", exact: true }).click()
  await page
    .getByRole("button", { name: "Nova transação", exact: true })
    .click()
  await page
    .locator('[data-slot="modal-backdrop"]')
    .click({ position: { x: 5, y: 5 }, force: true })
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await page
    .getByRole("button", { name: "Nova transação", exact: true })
    .click()
  await page.getByRole("button", { name: "Fechar modal" }).click()
  await expect(page.getByRole("dialog")).toHaveCount(0)
  expect(state.mutations).toHaveLength(0)
})

test("forms fit narrow viewports and support keyboard dismissal", async ({
  page,
}) => {
  await mockModalApi(page)
  await page.setViewportSize({ width: 360, height: 740 })
  for (const [path, button] of [
    ["/categories", "Nova categoria"],
    ["/transactions", "Nova transação"],
  ]) {
    await page.goto(path)
    await page.getByRole("button", { name: button, exact: true }).click()
    const modal = page.getByRole("dialog")
    const bounds = (await modal.boundingBox())!
    expect(bounds.width).toBe(328)
    expect(bounds.height).toBeLessThanOrEqual(708)
    expect(bounds.y).toBeGreaterThanOrEqual(16)
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth)
    ).toBe(360)
    await page.keyboard.press("Escape")
    await expect(modal).toHaveCount(0)
    await expect(
      page.getByRole("button", { name: button, exact: true })
    ).toBeFocused()
  }
})
