import type { ReactNode } from "react"
import { ArrowDownUp, Tag } from "lucide-react"
import { CategoryIcon } from "@/components/category-icon"
import type { CategoriesData } from "@/types/finance"

function StatCard({
  label,
  value,
  icon,
}: {
  label: string
  value: string | number
  icon: ReactNode
}) {
  return (
    <section
      aria-label={label}
      className="flex min-w-0 items-start gap-5 rounded-xl border border-gray-200 bg-white p-6"
    >
      <span className="mt-1 shrink-0" aria-hidden>
        {icon}
      </span>
      <div className="flex min-w-0 flex-col gap-2">
        <p
          className="truncate text-[28px] leading-8 font-bold"
          title={String(value)}
        >
          {value}
        </p>
        <h2 className="text-xs leading-4 font-medium tracking-wider text-gray-500 uppercase">
          {label}
        </h2>
      </div>
    </section>
  )
}

export function CategoryStats({ data }: { data: CategoriesData }) {
  const mostUsed = [...data.getCategories]
    .filter((category) => (category.transactionsCount ?? 0) > 0)
    .sort(
      (a, b) =>
        (b.transactionsCount ?? 0) - (a.transactionsCount ?? 0) ||
        a.title.localeCompare(b.title, "pt-BR")
    )[0]

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <StatCard
        label="Total de categorias"
        value={data.getCategories.length}
        icon={<Tag className="size-6 text-gray-600" />}
      />
      <StatCard
        label="Total de transações"
        value={data.getTransactions.totalCount}
        icon={<ArrowDownUp className="size-6 text-purple-base" />}
      />
      <StatCard
        label="Categoria mais utilizada"
        value={mostUsed?.title ?? "Nenhuma"}
        icon={
          mostUsed ? (
            <CategoryIcon
              icon={mostUsed.icon}
              color={mostUsed.color}
              variant="plain"
            />
          ) : (
            <Tag className="size-6 text-gray-400" />
          )
        }
      />
    </div>
  )
}
