import { CircleArrowDown, CircleArrowUp } from "lucide-react"
import { CategoryIcon } from "@/components/category-icon"
import { getCategoryColor } from "@/lib/categories"
import { Tag } from "@/components/tag"
import { formatCurrency, formatTransactionDate } from "@/lib/finance"
import type { Transaction } from "@/types/finance"

export function TransactionRow({ transaction }: { transaction: Transaction }) {
  const income = transaction.type === "income"
  const DirectionIcon = income ? CircleArrowUp : CircleArrowDown

  return (
    <li className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-3 p-5 lg:h-20 lg:grid-cols-[minmax(0,1fr)_160px_140px] lg:gap-x-0 lg:py-0">
      <div className="col-span-2 flex min-w-0 items-center gap-4 sm:col-span-1">
        <CategoryIcon
          icon={transaction.category?.icon}
          color={transaction.category?.color}
        />
        <div className="flex min-w-0 flex-col gap-0.5">
          <p
            className="truncate text-base leading-6 font-medium"
            title={transaction.description}
          >
            {transaction.description}
          </p>
          <time
            dateTime={transaction.date}
            className="block text-sm leading-5 text-gray-500"
          >
            {formatTransactionDate(transaction.date)}
          </time>
        </div>
      </div>
      <Tag
        category={getCategoryColor(transaction.category?.color)}
        className="max-w-full truncate sm:col-start-1 lg:col-auto lg:justify-self-center"
      >
        {transaction.category?.title ?? "Sem categoria"}
      </Tag>
      <div className="col-start-2 row-start-2 flex items-center justify-end gap-2 text-sm leading-5 font-semibold whitespace-nowrap tabular-nums sm:row-start-1 lg:col-auto lg:row-auto">
        <span>
          <span className="sr-only">{income ? "Entrada: " : "Saída: "}</span>
          {income ? "+" : "-"} {formatCurrency(transaction.amount)}
        </span>
        <DirectionIcon
          aria-hidden
          className={
            income
              ? "size-4 shrink-0 text-brand-base"
              : "size-4 shrink-0 text-danger"
          }
        />
      </div>
    </li>
  )
}
