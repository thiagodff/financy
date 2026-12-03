import {
  BriefcaseBusiness,
  CarFront,
  CircleHelp,
  Gift,
  House,
  PiggyBank,
  Plane,
  ShoppingCart,
  Tags,
  Ticket,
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
  house: House,
  home: House,
  piggybank: PiggyBank,
  plane: Plane,
  shoppingcart: ShoppingCart,
  tags: Tags,
  ticket: Ticket,
  utensils: Utensils,
  wallet: Wallet,
  zap: Zap,
}

export function CategoryIcon({
  icon,
  color,
}: {
  icon?: string
  color?: string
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
        "flex size-10 shrink-0 items-center justify-center rounded-lg",
        categoryPalette[getCategoryColor(color)].className
      )}
    >
      <Icon className="size-4" />
    </span>
  )
}
