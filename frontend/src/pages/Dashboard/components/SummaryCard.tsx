import type { LucideIcon } from "lucide-react"
import { formatCurrency } from "@/lib/finance"
import { cn } from "@/lib/utils"

export function SummaryCard({
  title,
  value,
  icon: Icon,
  iconClassName,
}: {
  title: string
  value: number
  icon: LucideIcon
  iconClassName: string
}) {
  return (
    <section
      aria-label={title}
      className="flex min-w-0 flex-col gap-4 rounded-xl border border-gray-200 bg-white p-6"
    >
      <h2 className="flex items-center gap-3 text-xs leading-4 font-medium tracking-wider text-gray-500 uppercase">
        <Icon aria-hidden className={cn("size-5 shrink-0", iconClassName)} />
        {title}
      </h2>
      <p className="text-[28px] leading-8 font-bold break-words tabular-nums">
        {formatCurrency(value)}
      </p>
    </section>
  )
}
