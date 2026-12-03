import { ChevronRight } from "lucide-react"
import { Link } from "react-router-dom"
import { Tag } from "@/components/tag"
import { getCategoryColor } from "@/lib/categories"
import { formatCurrency } from "@/lib/finance"
import type { Category } from "@/types/finance"
import { DashboardAction } from "./DashboardAction"

export function CategoryOverview({ categories }: { categories: Category[] }) {
  return (
    <section
      aria-labelledby="categories-title"
      className="min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white"
    >
      <div className="flex items-center justify-between gap-3 border-b border-gray-200 p-5">
        <h2
          id="categories-title"
          className="text-xs leading-4 font-medium tracking-wider text-gray-500 uppercase"
        >
          Categorias
        </h2>
        <DashboardAction
          disabled={false}
          title="Gerenciar categorias"
          render={<Link to="/categories" />}
          nativeButton={false}
          role="link"
        >
          Gerenciar
          <ChevronRight aria-hidden />
        </DashboardAction>
      </div>
      {categories.length ? (
        <ul className="flex flex-col gap-5 p-5">
          {categories.slice(0, 5).map((category) => {
            const count = category.transactionsCount ?? 0
            return (
              <li
                key={category.id}
                className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 text-sm leading-5"
              >
                <Tag
                  category={getCategoryColor(category.color)}
                  className="max-w-full truncate"
                  title={category.title}
                >
                  {category.title}
                </Tag>
                <span className="whitespace-nowrap text-gray-500">
                  {count} {count === 1 ? "item" : "itens"}
                </span>
                <span className="font-semibold whitespace-nowrap tabular-nums">
                  {formatCurrency(category.totalAmount ?? 0)}
                </span>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="p-5 text-sm leading-6 text-gray-500">
          Você ainda não tem categorias cadastradas.
        </p>
      )}
    </section>
  )
}
