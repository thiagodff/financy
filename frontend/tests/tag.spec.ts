import { test, expect } from "@playwright/test"
import { openFixture, expectSize } from "./helpers"

const palette = {
  gray: ["rgb(229, 231, 235)", "rgb(55, 65, 81)"],
  blue: ["rgb(219, 234, 254)", "rgb(29, 78, 216)"],
  purple: ["rgb(243, 232, 255)", "rgb(126, 34, 206)"],
  pink: ["rgb(252, 231, 243)", "rgb(190, 24, 93)"],
  red: ["rgb(254, 226, 226)", "rgb(185, 28, 28)"],
  orange: ["rgb(255, 237, 213)", "rgb(194, 65, 12)"],
  yellow: ["rgb(247, 243, 202)", "rgb(161, 98, 7)"],
  green: ["rgb(224, 250, 233)", "rgb(21, 128, 61)"],
}

test("all eight tag categories preserve Figma colors, pill shape and typography", async ({
  page,
}) => {
  await openFixture(page, "tag")
  for (const [category, [background, foreground]] of Object.entries(palette)) {
    const tag = page.getByTestId(category)
    await expect(tag).toHaveText("Label")
    await expectSize(tag, null, 28)
    await expect(tag).toHaveCSS("background-color", background)
    await expect(tag).toHaveCSS("color", foreground)
    await expect(tag).toHaveCSS("font-size", "14px")
    await expect(tag).toHaveCSS("font-weight", "500")
    await expect(tag).toHaveCSS("line-height", "20px")
    await expect(tag).toHaveCSS("padding-left", "12px")
    await expect(tag).toHaveCSS("padding-top", "4px")
    const radius = await tag.evaluate((el) =>
      parseFloat(getComputedStyle(el).borderRadius)
    )
    expect(radius).toBeGreaterThanOrEqual(14)
  }
})
