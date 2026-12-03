import {
  BriefcaseBusiness,
  CarFront,
  CircleHelp,
  Gift,
  HeartPulse,
  House,
  PiggyBank,
  Plane,
  ShoppingCart,
  Tags,
  Ticket,
  ToolCase,
  Utensils,
  Wallet,
  Zap,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { categoryPalette, getCategoryColor } from "@/lib/categories"

const icons = {
  briefcasebusiness: BriefcaseBusiness,
  carfront: CarFront,
  car: CarFront,
  gift: Gift,
  heartpulse: HeartPulse,
  house: House,
  home: House,
  piggybank: PiggyBank,
  plane: Plane,
  shoppingcart: ShoppingCart,
  tags: Tags,
  ticket: Ticket,
  toolcase: ToolCase,
  toolbox: ToolCase,
  utensils: Utensils,
  wallet: Wallet,
  zap: Zap,
}

export function CategoryIcon({
  icon,
  color,
  variant = "boxed",
}: {
  icon?: string
  color?: string
  variant?: "boxed" | "plain"
}) {
  const name =
    icon
      ?.replace(/^Icon\//i, "")
      .replace(/[^a-z]/gi, "")
      .toLowerCase() ?? ""
  const Icon = icons[name as keyof typeof icons] ?? CircleHelp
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
