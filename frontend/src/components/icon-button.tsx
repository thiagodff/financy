import type { ComponentProps } from "react"
import type { LucideIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type IconButtonProps = Omit<
  ComponentProps<typeof Button>,
  "variant" | "size" | "children" | "className" | "aria-label"
> & {
  icon: LucideIcon
  "aria-label": string
  variant?: "outline" | "danger"
  className?: string
}

export function IconButton({
  icon: Icon,
  variant = "outline",
  className,
  ...props
}: IconButtonProps) {
  return (
    <Button
      {...props}
      variant="outline"
      size="icon"
      className={cn(variant === "danger" && "text-danger", className)}
    >
      <Icon aria-hidden />
    </Button>
  )
}
