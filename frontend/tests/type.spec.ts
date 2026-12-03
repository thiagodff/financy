import { test, expect } from "@playwright/test"
import { openFixture, expectSize } from "./helpers"

test("income and expense indicators have matching labels, Lucide icons and colors", async ({
  page,
}) => {
  await openFixture(page, "type")
  for (const [category, label, color, iconColor, iconName] of [
    [
      "green",
      "Entrada",
      "rgb(21, 128, 61)",
      "rgb(22, 163, 74)",
      "lucide-circle-arrow-up",
    ],
    [
      "red",
      "Saída",
      "rgb(185, 28, 28)",
      "rgb(220, 38, 38)",
      "lucide-circle-arrow-down",
    ],
  ]) {
    const indicator = page.getByTestId(category)
    await expect(indicator).toHaveText(label)
    await expectSize(indicator, null, 20)
    await expect(indicator).toHaveCSS("background-color", "rgba(0, 0, 0, 0)")
    await expect(indicator).toHaveCSS("color", color)
    await expect(indicator).toHaveCSS("font-size", "14px")
    await expect(indicator).toHaveCSS("font-weight", "500")
    await expect(indicator).toHaveCSS("column-gap", "8px")
    const icon = indicator.locator("svg")
    await expectSize(icon, 16, 16)
    await expect(icon).toHaveCSS("color", iconColor)
    await expect(icon).toHaveClass(new RegExp(iconName))
    await expect(icon).toHaveAttribute("aria-hidden", "true")
  }
})
