import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "w-full min-w-0 border-0 bg-transparent p-0 text-base leading-[18px] font-normal text-gray-800 outline-none placeholder:text-gray-400 disabled:cursor-not-allowed disabled:text-black",
        className
      )}
      {...props}
    />
  )
}

export { Input }
