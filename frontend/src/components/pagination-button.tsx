import type { ComponentProps } from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type PaginationButtonProps = Omit<
  ComponentProps<typeof Button>,
  "variant" | "size" | "className"
> & {
  isActive?: boolean
  className?: string
}

export function PaginationButton({
  isActive = false,
  className,
  ...props
}: PaginationButtonProps) {
  return (
    <Button
      {...props}
      variant="outline"
      size="icon"
      aria-current={isActive ? "page" : undefined}
      className={cn(
        isActive &&
          "border-transparent bg-brand-base text-white enabled:hover:bg-brand-base",
        className
      )}
    />
  )
}
