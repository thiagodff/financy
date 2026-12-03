import type { ComponentProps } from "react"
import type { LucideIcon } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type LinkProps = Omit<ComponentProps<"a">, "href"> & {
  href: string
  leftIcon?: LucideIcon
  rightIcon?: LucideIcon
}

export function Link({
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  children,
  className,
  ...props
}: LinkProps) {
  return (
    <a
      {...props}
      className={cn(
        buttonVariants({ variant: "link" }),
        "h-auto gap-1 rounded-none border-0 p-0 text-sm leading-5 [&_svg]:size-5",
        className
      )}
    >
      {LeftIcon && <LeftIcon aria-hidden />}
      {children}
      {RightIcon && <RightIcon aria-hidden />}
    </a>
  )
}
