import { test, expect } from "@playwright/test"
import { openFixture, expectSize } from "./helpers"

test.beforeEach(async ({ page }) => openFixture(page, "input"))

test("empty, filled, active, error and disabled match the guide", async ({
  page,
}) => {
  const empty = page.getByRole("textbox", { name: "Empty", exact: true })
  const control = empty.locator("..")
  await expectSize(control, null, 48)
  await expect(control).toHaveCSS("border-radius", "8px")
  await expect(control).toHaveCSS("border-color", "rgb(209, 213, 219)")
  await expect(empty).toHaveCSS("font-size", "16px")
  await expect(empty).toHaveCSS("line-height", "18px")
  await expect(control.locator("svg")).toHaveCSS("color", "rgb(156, 163, 175)")
  await expect(empty).toHaveAccessibleDescription("Helper")
  await empty.focus()
  await expect(control.locator("svg")).toHaveCSS("color", "rgb(31, 111, 67)")
  await empty.fill("Typed text")
  await expect(empty).toHaveValue("Typed text")
  await expect(page.getByText("Empty", { exact: true })).toHaveCSS(
    "color",
    "rgb(31, 111, 67)"
  )
  await expect(control.locator("svg")).toHaveCSS("color", "rgb(31, 111, 67)")
  await empty.blur()
  await expect(control.locator("svg")).toHaveCSS("color", "rgb(17, 24, 39)")
  await expect(
    page.getByRole("textbox", { name: "Filled", exact: true })
  ).toHaveValue("Text")
  const error = page.getByRole("textbox", { name: "Error", exact: true })
  await expect(error).toHaveAttribute("aria-invalid", "true")
  await expect(page.getByText("Error", { exact: true })).toHaveCSS(
    "color",
    "rgb(239, 68, 68)"
  )
  await expect(error.locator("..").locator("svg")).toHaveCSS(
    "color",
    "rgb(239, 68, 68)"
  )
  const disabled = page.getByRole("textbox", { name: "Disabled", exact: true })
  await expect(disabled).toBeDisabled()
  await expect(disabled.locator("..")).toHaveCSS("opacity", "0.5")
  await expect(page.getByText("Disabled", { exact: true })).toHaveCSS(
    "opacity",
    "1"
  )
  await expect(
    page.getByRole("textbox", { name: "Message", exact: true })
  ).toHaveAccessibleDescription("Campo obrigatório")
})

test("select opens with keyboard, exposes check and updates selection", async ({
  page,
}) => {
  const select = page.getByRole("combobox", { name: "Select", exact: true })
  await expectSize(select, null, 48)
  await expect(select).toContainText("Option 1")
  await select.focus()
  await page.keyboard.press("ArrowDown")
  await expect(select).toHaveAttribute("aria-expanded", "true")
  await expect(select.locator("svg").last()).toHaveCSS(
    "transform",
    "matrix(-1, 0, 0, -1, 0, 0)"
  )
  await expect(page.getByRole("option", { name: "Option 1" })).toHaveAttribute(
    "aria-selected",
    "true"
  )
  await expect(
    page.getByRole("option", { name: "Option 1" }).locator("svg")
  ).toHaveCSS("color", "rgb(25, 173, 112)")
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("Enter")
  await expect(select).toContainText("Option 2")
  await expect(select).toHaveAttribute("aria-expanded", "false")
  await select.click()
  await page.keyboard.press("Escape")
  await expect(select).toBeFocused()
})
