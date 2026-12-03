import type { ComponentProps } from "react"
import type { Tag } from "@/components/tag"

type CategoryColor = NonNullable<ComponentProps<typeof Tag>["category"]>

export const categoryPalette: Record<
  CategoryColor,
  { className: string; hex: string[] }
> = {
  gray: {
    className: "bg-gray-200 text-gray-700",
    hex: ["#374151", "#6b7280", "#e5e7eb"],
  },
  blue: {
    className: "bg-blue-light text-blue-base",
    hex: ["#1d4ed8", "#2563eb", "#dbeafe"],
  },
  purple: {
    className: "bg-purple-light text-purple-base",
    hex: ["#7e22ce", "#9333ea", "#f3e8ff"],
  },
  pink: {
    className: "bg-pink-light text-pink-base",
    hex: ["#be185d", "#db2777", "#fce7f3"],
  },
  red: {
    className: "bg-red-light text-red-base",
    hex: ["#b91c1c", "#dc2626", "#fee2e2"],
  },
  orange: {
    className: "bg-orange-light text-orange-base",
    hex: ["#c2410c", "#ea580c", "#ffedd5"],
  },
  yellow: {
    className: "bg-yellow-light text-yellow-base",
    hex: ["#a16207", "#ca8a04", "#f7f3ca"],
  },
  green: {
    className: "bg-green-light text-green-base",
    hex: ["#15803d", "#16a34a", "#e0fae9"],
  },
}

export function getCategoryColor(value?: string): CategoryColor {
  const color = value?.trim().toLowerCase() ?? ""
  if (Object.hasOwn(categoryPalette, color)) return color as CategoryColor
  return (
    (Object.entries(categoryPalette).find(([, entry]) =>
      entry.hex.includes(color)
    )?.[0] as CategoryColor | undefined) ?? "gray"
  )
}
