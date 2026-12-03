import { test, expect } from "@playwright/test"
import { openFixture, expectSize } from "./helpers"

test("link supports both icon positions, hover and native keyboard navigation", async ({
  page,
}) => {
  await openFixture(page, "link")
  const link = page.getByRole("link", { name: "Label", exact: true })
  await expectSize(link, null, 20)
  await expect(link).toHaveCSS("color", "rgb(31, 111, 67)")
  await expect(link).toHaveCSS("font-size", "14px")
  await expect(link).toHaveCSS("line-height", "20px")
  await expect(link).toHaveCSS("text-decoration-line", "none")
  await link.hover()
  await expect(link).toHaveCSS("text-decoration-line", "underline")
  for (const name of ["Anterior", "Próximo", "Ambos"]) {
    const item = page.getByRole("link", { name, exact: true })
    await expect(item).toHaveCSS("column-gap", "4px")
    await expect(item.locator("svg")).toHaveCount(name === "Ambos" ? 2 : 1)
    await expect(item.locator("svg").first()).toHaveCSS("width", "20px")
  }
  await page.keyboard.press("Tab")
  await link.focus()
  await expect(link).toHaveCSS("outline-style", "solid")
  await page.keyboard.press("Enter")
  await expect(page).toHaveURL(/#target$/)
})
