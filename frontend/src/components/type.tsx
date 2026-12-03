import type { ComponentProps } from "react"
import { CircleArrowDown, CircleArrowUp } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

type TypeProps = Omit<ComponentProps<typeof Badge>, "variant" | "className"> & {
  category?: "green" | "red"
  className?: string
}

export function Type({
  category = "green",
  children,
  className,
  ...props
}: TypeProps) {
  const income = category === "green"
  const Icon = income ? CircleArrowUp : CircleArrowDown
  return (
    <Badge
      {...props}
      className={cn(
        "h-5 gap-2 rounded-none border-0 bg-transparent p-0 text-sm leading-5 font-medium [&>svg]:size-4",
        income ? "text-green-dark" : "text-red-dark",
        className
      )}
    >
      <Icon
        aria-hidden
        className={income ? "text-green-base" : "text-red-base"}
      />
      {children ?? (income ? "Entrada" : "Saída")}
    </Badge>
  )
}
