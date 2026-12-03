import { expect, type Locator, type Page } from "@playwright/test"

export async function openFixture(page: Page, component: string) {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto(`/tests/fixtures/index.html?component=${component}`)
  await expect(page.locator("main")).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  expect(errors).toEqual([])
}

export async function expectSize(
  locator: Locator,
  width: number | null,
  height: number
) {
  if (width !== null) await expect(locator).toHaveCSS("width", `${width}px`)
  await expect(locator).toHaveCSS("height", `${height}px`)
}
