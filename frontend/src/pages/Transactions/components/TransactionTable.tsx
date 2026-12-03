import { ChevronLeft, ChevronRight, SquarePen, Trash2 } from "lucide-react"
import { CategoryIcon } from "@/components/category-icon"
import { IconButton } from "@/components/icon-button"
import { PaginationButton } from "@/components/pagination-button"
import { Tag } from "@/components/tag"
import { Type } from "@/components/type"
import { getCategoryColor } from "@/lib/categories"
import { formatCurrency, formatTransactionDate } from "@/lib/finance"
import { paginationItems } from "@/lib/transaction-filters"
import type { Transaction, TransactionsPage } from "@/types/finance"

export function TransactionTable({
  result,
  loading,
  onPageChange,
  onDelete,
}: {
  result?: TransactionsPage
  loading: boolean
  onPageChange: (page: number) => void
  onDelete: (transaction: Transaction) => void
}) {
  const count = result?.totalCount ?? 0
  const page = result?.page ?? 1
  const totalPages = result?.totalPages ?? 0
  const start =
    count && result?.items.length ? (page - 1) * result.pageSize + 1 : 0
  const end = result
    ? Math.min(start ? start + result.items.length - 1 : 0, count)
    : 0

  return (
    <section
      aria-label="Transações"
      className="min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white"
      aria-busy={loading}
    >
      <div
        role="region"
        aria-label="Tabela de transações"
        tabIndex={0}
        className="overflow-x-auto outline-none focus-visible:ring-2 focus-visible:ring-brand-base/30 focus-visible:ring-inset"
      >
        <table className="w-full min-w-[960px] table-fixed border-collapse text-sm leading-5">
          <caption className="sr-only">Lista de transações financeiras</caption>
          <colgroup>
            <col className="w-[34%]" />
            <col className="w-[12%]" />
            <col className="w-[17%]" />
            <col className="w-[13%]" />
            <col className="w-[14%]" />
            <col className="w-[120px]" />
          </colgroup>
          <thead className="border-b border-gray-200 text-xs leading-4 font-medium tracking-wider text-gray-500 uppercase">
            <tr>
              <th scope="col" className="px-6 py-5 text-left font-medium">
                Descrição
              </th>
              <th scope="col" className="px-3 py-5 text-center font-medium">
                Data
              </th>
              <th scope="col" className="px-3 py-5 text-center font-medium">
                Categoria
              </th>
              <th scope="col" className="px-3 py-5 text-left font-medium">
                Tipo
              </th>
              <th scope="col" className="px-3 py-5 text-right font-medium">
                Valor
              </th>
              <th scope="col" className="px-6 py-5 text-right font-medium">
                Ações
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan={6} className="p-6 text-gray-500">
                  <p role="status">Carregando transações...</p>
                </td>
              </tr>
            ) : result?.items.length ? (
              result.items.map((transaction) => (
                <tr key={transaction.id}>
                  <td className="px-6 py-4">
                    <div className="flex min-w-0 items-center gap-4">
                      <CategoryIcon
                        icon={transaction.category?.icon}
                        color={transaction.category?.color}
                      />
                      <span
                        className="truncate text-base leading-6 font-medium"
                        title={transaction.description}
                      >
                        {transaction.description}
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-4 text-center text-gray-500">
                    <time dateTime={transaction.date}>
                      {formatTransactionDate(transaction.date)}
                    </time>
                  </td>
                  <td className="px-3 py-4 text-center">
                    <Tag
                      category={getCategoryColor(transaction.category?.color)}
                      className="max-w-full truncate"
                      title={transaction.category?.title}
                    >
                      {transaction.category?.title ?? "Sem categoria"}
                    </Tag>
                  </td>
                  <td className="px-3 py-4">
                    <Type
                      category={transaction.type === "income" ? "green" : "red"}
                    />
                  </td>
                  <td className="px-3 py-4 text-right font-semibold whitespace-nowrap tabular-nums">
                    {transaction.type === "income" ? "+" : "-"}{" "}
                    {formatCurrency(transaction.amount)}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-end gap-2">
                      <IconButton
                        icon={Trash2}
                        variant="danger"
                        aria-label={`Excluir ${transaction.description}`}
                        onClick={() => onDelete(transaction)}
                      />
                      <IconButton
                        icon={SquarePen}
                        aria-label={`Editar ${transaction.description}`}
                        disabled
                        title="Disponível em breve"
                        className="disabled:opacity-100"
                      />
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="p-6 text-gray-500">
                  Nenhuma transação encontrada para os filtros selecionados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-200 p-6 text-sm leading-5 text-gray-600">
        <p aria-live="polite">
          {loading
            ? "Carregando resultados..."
            : `${start} a ${end} | ${count} ${count === 1 ? "resultado" : "resultados"}`}
        </p>
        <nav
          aria-label="Paginação de transações"
          className="flex items-center gap-2"
        >
          <PaginationButton
            aria-label="Página anterior"
            disabled={loading || page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            <ChevronLeft aria-hidden />
          </PaginationButton>
          {paginationItems(page, totalPages).map((item, index) =>
            item === "ellipsis" ? (
              <span key={`ellipsis-${index}`} aria-hidden className="px-1">
                …
              </span>
            ) : (
              <PaginationButton
                key={item}
                aria-label={`Página ${item}`}
                isActive={item === page}
                disabled={loading}
                onClick={() => onPageChange(item)}
              >
                {item}
              </PaginationButton>
            )
          )}
          <PaginationButton
            aria-label="Próxima página"
            disabled={loading || page >= totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            <ChevronRight aria-hidden />
          </PaginationButton>
        </nav>
      </div>
    </section>
  )
}
