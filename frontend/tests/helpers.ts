import { expect, type Locator, type Page } from "@playwright/test"

export async function openFixture(page: Page, component: string) {
  await page.goto(`/tests/fixtures/index.html?component=${component}`)
  await page.evaluate(() => document.fonts.ready)
}

export async function expectSize(
  locator: Locator,
  width: number | null,
  height: number
) {
  if (width !== null) await expect(locator).toHaveCSS("width", `${width}px`)
  await expect(locator).toHaveCSS("height", `${height}px`)
}
