import type { ComponentProps } from "react"
import type { LucideIcon } from "lucide-react"
import { Button } from "@/components/ui/button"

type LabelButtonProps = Omit<
  ComponentProps<typeof Button>,
  "variant" | "size"
> & {
  variant?: "solid" | "outline"
  size?: "md" | "sm"
  icon?: LucideIcon
}

export function LabelButton({
  variant = "solid",
  size = "md",
  icon: Icon,
  children,
  ...props
}: LabelButtonProps) {
  return (
    <Button
      {...props}
      variant={variant === "solid" ? "default" : "outline"}
      size={size === "md" ? "default" : "sm"}
    >
      {Icon && <Icon aria-hidden />}
      {children}
    </Button>
  )
}
