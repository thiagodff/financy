import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent font-medium whitespace-nowrap transition-colors outline-none select-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-base disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-brand-base text-white enabled:hover:bg-brand-dark",
        outline:
          "border-gray-300 bg-white text-gray-700 enabled:hover:bg-gray-200",
        ghost: "text-gray-700 enabled:hover:bg-gray-200",
        link: "text-brand-base hover:underline",
      },
      size: {
        default: "h-12 gap-2 px-4 text-base leading-6 [&_svg]:size-[18px]",
        sm: "h-9 gap-2 px-3 text-sm leading-5 [&_svg]:size-4",
        icon: "size-8 p-0 text-sm leading-5 [&_svg]:size-4",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      type="button"
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
