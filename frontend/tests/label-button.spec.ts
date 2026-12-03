import { test, expect } from "@playwright/test"
import { openFixture, expectSize } from "./helpers"

test("solid and outline in md and sm have all visual states and native behavior", async ({
  page,
}) => {
  await openFixture(page, "label-button")
  for (const size of ["md", "sm"]) {
    for (const variant of ["solid", "outline"]) {
      const button = page.getByTestId(`${size}-${variant}`)
      await expectSize(button, null, size === "md" ? 48 : 36)
      await expect(button).toHaveCSS("border-radius", "8px")
      await expect(button).toHaveCSS(
        "font-size",
        size === "md" ? "16px" : "14px"
      )
      await expect(button).toHaveCSS(
        "line-height",
        size === "md" ? "24px" : "20px"
      )
      await expect(button.locator("svg")).toHaveCSS(
        "width",
        size === "md" ? "18px" : "16px"
      )
      await expect(button).toHaveCSS(
        "background-color",
        variant === "solid" ? "rgb(31, 111, 67)" : "rgb(255, 255, 255)"
      )
      await button.hover()
      await expect(button).toHaveCSS(
        "background-color",
        variant === "solid" ? "rgb(18, 75, 43)" : "rgb(229, 231, 235)"
      )
      const disabled = page.getByTestId(`${size}-${variant}-disabled`)
      await expect(disabled).toBeDisabled()
      await expect(disabled).toHaveCSS("opacity", "0.5")
    }
  }
  const button = page.getByTestId("md-solid")
  await page.keyboard.press("Tab")
  await button.focus()
  await page.keyboard.press("Enter")
  await expect(page.locator("output")).toHaveText("1")
  await expect(button).toHaveCSS("outline-style", "solid")
  await page.getByTestId("md-solid-disabled").dispatchEvent("click")
  await expect(page.locator("output")).toHaveText("1")
  await expect(
    page.getByRole("button", { name: "Sem ícone" }).locator("svg")
  ).toHaveCount(0)
})
