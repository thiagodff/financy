import type { ComponentProps } from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function DashboardAction({
  className,
  ...props
}: ComponentProps<typeof Button>) {
  return (
    <Button
      variant="link"
      disabled
      title="Disponível em breve"
      className={cn(
        "h-auto gap-1 rounded-none border-0 p-0 text-sm leading-5 disabled:opacity-100 [&_svg]:size-5",
        className
      )}
      {...props}
    />
  )
}
