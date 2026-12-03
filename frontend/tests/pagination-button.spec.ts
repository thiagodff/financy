import { test, expect } from "@playwright/test"
import { openFixture, expectSize } from "./helpers"

test("pagination default, hover, active and disabled states match the guide", async ({
  page,
}) => {
  await openFixture(page, "pagination-button")
  const first = page.getByRole("button", { name: "Página 1" })
  const active = page.getByRole("button", { name: "Página 2" })
  const disabled = page.getByRole("button", { name: "Página 3" })
  for (const button of [first, active, disabled]) {
    await expectSize(button, 32, 32)
    await expect(button).toHaveCSS("border-radius", "8px")
    await expect(button).toHaveCSS("font-size", "14px")
    await expect(button).toHaveCSS("line-height", "20px")
  }
  await expect(first).toHaveCSS("background-color", "rgb(255, 255, 255)")
  await expect(first).toHaveCSS("border-color", "rgb(209, 213, 219)")
  await first.hover()
  await expect(first).toHaveCSS("background-color", "rgb(229, 231, 235)")
  await expect(active).toHaveAttribute("aria-current", "page")
  await expect(active).toHaveCSS("background-color", "rgb(31, 111, 67)")
  await expect(active).toHaveCSS("color", "rgb(255, 255, 255)")
  await expect(disabled).toBeDisabled()
  await expect(disabled).toHaveCSS("opacity", "0.5")
  await disabled.dispatchEvent("click")
  await expect(page.locator("output")).toHaveText("1")
  await page.keyboard.press("Tab")
  await active.focus()
  await page.keyboard.press("Enter")
  await expect(page.locator("output")).toHaveText("2")
})
