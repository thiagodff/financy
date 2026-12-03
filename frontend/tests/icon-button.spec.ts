import { test, expect } from "@playwright/test"
import { openFixture, expectSize } from "./helpers"

test("outline and danger icon buttons follow the guide and prevent disabled activation", async ({
  page,
}) => {
  await openFixture(page, "icon-button")
  for (const [name, color] of [
    ["Adicionar", "rgb(55, 65, 81)"],
    ["Excluir", "rgb(239, 68, 68)"],
  ]) {
    const button = page.getByRole("button", { name, exact: true })
    await expectSize(button, 32, 32)
    await expect(button).toHaveCSS("background-color", "rgb(255, 255, 255)")
    await expect(button).toHaveCSS("border-color", "rgb(209, 213, 219)")
    await expect(button).toHaveCSS("border-radius", "8px")
    await expect(button.locator("svg")).toHaveCSS("width", "16px")
    await expect(button.locator("svg")).toHaveCSS("color", color)
    await button.hover()
    await expect(button).toHaveCSS("background-color", "rgb(229, 231, 235)")
    const disabled = page.getByRole("button", {
      name: `${name} indisponível`,
      exact: true,
    })
    await expect(disabled).toBeDisabled()
    await expect(disabled).toHaveCSS("opacity", "0.5")
    await disabled.dispatchEvent("click")
  }
  await expect(page.locator("output")).toHaveText("0")
  await page.keyboard.press("Tab")
  const button = page.getByRole("button", { name: "Adicionar", exact: true })
  await button.focus()
  await page.keyboard.press("Space")
  await expect(page.locator("output")).toHaveText("1")
  await expect(button).toHaveCSS("outline-style", "solid")
})
