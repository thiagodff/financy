import { CircleHelp } from "lucide-react"
import { categoryIcons, normalizeCategoryIcon } from "@/lib/category-icons"
import { cn } from "@/lib/utils"
import { categoryPalette, getCategoryColor } from "@/lib/categories"

export function CategoryIcon({
  icon,
  color,
  variant = "boxed",
}: {
  icon?: string
  color?: string
  variant?: "boxed" | "plain"
}) {
  const Icon = categoryIcons[normalizeCategoryIcon(icon ?? "")] ?? CircleHelp
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center",
        variant === "boxed" ? "size-10 rounded-lg" : "size-6",
        categoryPalette[getCategoryColor(color)].className,
        variant === "plain" && "bg-transparent"
      )}
    >
      <Icon className={variant === "boxed" ? "size-4" : "size-6"} />
    </span>
  )
}
