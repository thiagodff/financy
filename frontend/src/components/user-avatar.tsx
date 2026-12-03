import { cn } from "@/lib/utils"

export function UserAvatar({
  name,
  size = "sm",
}: {
  name: string
  size?: "sm" | "lg"
}) {
  const words = name.trim().split(/\s+/).filter(Boolean)
  const initials =
    [words[0]?.[0], words.length > 1 ? words.at(-1)?.[0] : undefined]
      .join("")
      .toLocaleUpperCase("pt-BR") || "U"

  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-gray-300 font-medium text-gray-800",
        size === "sm"
          ? "size-9 text-sm leading-5"
          : "size-16 text-[28px] leading-10"
      )}
    >
      {initials}
    </span>
  )
}
