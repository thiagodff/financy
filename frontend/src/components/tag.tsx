import type { ComponentProps } from "react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

const categories = {
  gray: "bg-gray-200 text-gray-700",
  blue: "bg-blue-light text-blue-dark",
  purple: "bg-purple-light text-purple-dark",
  pink: "bg-pink-light text-pink-dark",
  red: "bg-red-light text-red-dark",
  orange: "bg-orange-light text-orange-dark",
  yellow: "bg-yellow-light text-yellow-dark",
  green: "bg-green-light text-green-dark",
}

type TagProps = Omit<ComponentProps<typeof Badge>, "variant" | "className"> & {
  category?: keyof typeof categories
  className?: string
}

export function Tag({ category = "gray", className, ...props }: TagProps) {
  return (
    <Badge
      {...props}
      className={cn(
        "h-7 rounded-full border-0 px-3 py-1 text-sm leading-5 font-medium",
        categories[category],
        className
      )}
    />
  )
}
