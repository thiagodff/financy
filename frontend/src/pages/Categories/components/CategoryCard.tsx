import { SquarePen, Trash2 } from "lucide-react"
import { CategoryIcon } from "@/components/category-icon"
import { IconButton } from "@/components/icon-button"
import { Tag } from "@/components/tag"
import { getCategoryColor } from "@/lib/categories"
import type { Category } from "@/types/finance"

export function CategoryCard({ category }: { category: Category }) {
  const count = category.transactionsCount ?? 0

  return (
    <article
      aria-label={category.title}
      className="flex h-full min-w-0 flex-col gap-6 rounded-xl border border-gray-200 bg-white p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <CategoryIcon icon={category.icon} color={category.color} />
        <div className="flex gap-2">
          <IconButton
            aria-label={`Excluir ${category.title}`}
            icon={Trash2}
            variant="danger"
            disabled
            title="Disponível em breve"
            className="disabled:opacity-100"
          />
          <IconButton
            aria-label={`Editar ${category.title}`}
            icon={SquarePen}
            disabled
            title="Disponível em breve"
            className="disabled:opacity-100"
          />
        </div>
      </div>
      <div className="min-w-0 flex-1 space-y-1">
        <h2
          className="truncate text-base leading-6 font-semibold"
          title={category.title}
        >
          {category.title}
        </h2>
        <p
          className="line-clamp-2 min-h-10 text-sm leading-5 text-gray-600"
          title={category.description || undefined}
        >
          {category.description || "Sem descrição"}
        </p>
      </div>
      <div className="flex min-w-0 items-center justify-between gap-3">
        <Tag
          category={getCategoryColor(category.color)}
          className="max-w-full min-w-0 shrink truncate"
          title={category.title}
        >
          {category.title}
        </Tag>
        <span className="shrink-0 text-sm leading-5 whitespace-nowrap text-gray-500">
          {count} {count === 1 ? "item" : "itens"}
        </span>
      </div>
    </article>
  )
}
