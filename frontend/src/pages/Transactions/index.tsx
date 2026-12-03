import { useEffect, useState } from "react"
import { useQuery } from "@apollo/client/react"
import { Plus, Search } from "lucide-react"
import { DeleteConfirmation } from "@/components/delete-confirmation"
import { TransactionModal } from "@/components/transaction-modal"
import { Input } from "@/components/input"
import { LabelButton } from "@/components/label-button"
import { deleteEntity } from "@/lib/delete-entity"
import {
  GET_CATEGORY_OPTIONS,
  GET_TRANSACTIONS,
} from "@/lib/graphql/queries/Transactions"
import { periodOptions } from "@/lib/transaction-filters"
import type { Transaction, TransactionFilter } from "@/types/finance"
import { TransactionTable } from "./components/TransactionTable"

export function Transactions() {
  const [today] = useState(() => new Date())
  const [filters, setFilters] = useState({
    search: "",
    type: "all",
    category: "all",
    period: `${today.getUTCFullYear()}-${today.getUTCMonth() + 1}`,
    page: 1,
  })
  const [search, setSearch] = useState("")
  const [selected, setSelected] = useState<Transaction | null>(null)
  const [notice, setNotice] = useState("")
  const [editor, setEditor] = useState<{ transaction?: Transaction } | null>(
    null
  )
  const options = useQuery(GET_CATEGORY_OPTIONS)
  const [year, month] = filters.period.split("-").map(Number)
  const filter: TransactionFilter = {
    page: filters.page,
    pageSize: 10,
    ...(filters.search ? { search: filters.search } : {}),
    ...(filters.type !== "all"
      ? { type: filters.type as Transaction["type"] }
      : {}),
    ...(filters.category !== "all" ? { categoryId: filters.category } : {}),
    ...(filters.period !== "all" ? { year, month } : {}),
  }
  const { data, loading, error, refetch } = useQuery(GET_TRANSACTIONS, {
    variables: { filter },
    fetchPolicy: "network-only",
  })

  useEffect(() => {
    const timeout = setTimeout(
      () =>
        setFilters((previous) =>
          previous.search === search.trim()
            ? previous
            : { ...previous, search: search.trim(), page: 1 }
        ),
      300
    )
    return () => clearTimeout(timeout)
  }, [search])

  function changeFilter(
    key: "type" | "category" | "period",
    value: string | null
  ) {
    setFilters((previous) => ({ ...previous, [key]: value ?? "all", page: 1 }))
  }

  return (
    <main className="flex min-w-0 flex-col gap-8 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl leading-8 font-bold">Transações</h1>
          <p className="text-base leading-6 text-gray-600">
            Gerencie todas as suas transações financeiras
          </p>
        </div>
        <LabelButton
          size="sm"
          icon={Plus}
          onClick={() => {
            setNotice("")
            setEditor({})
          }}
        >
          Nova transação
        </LabelButton>
      </div>
      <section
        aria-label="Filtros de transações"
        className="grid gap-4 rounded-xl border border-gray-200 bg-white p-6 md:grid-cols-2 lg:grid-cols-4"
      >
        <Input
          label="Buscar"
          placeholder="Buscar por descrição"
          leftIcon={Search}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          type="search"
        />
        <Input
          variant="select"
          label="Tipo"
          value={filters.type}
          onValueChange={(value) => changeFilter("type", value)}
          options={[
            { label: "Todos", value: "all" },
            { label: "Entrada", value: "income" },
            { label: "Saída", value: "expense" },
          ]}
        />
        <Input
          variant="select"
          label="Categoria"
          value={filters.category}
          onValueChange={(value) => changeFilter("category", value)}
          disabled={options.loading || Boolean(options.error)}
          options={[
            { label: "Todas", value: "all" },
            ...[...(options.data?.getCategories ?? [])]
              .sort((a, b) => a.title.localeCompare(b.title, "pt-BR"))
              .map((category) => ({
                label: category.title,
                value: category.id,
              })),
          ]}
        />
        <Input
          variant="select"
          label="Período"
          value={filters.period}
          onValueChange={(value) => changeFilter("period", value)}
          options={periodOptions(today)}
        />
      </section>
      {options.error && (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-4 text-sm text-danger"
        >
          <p>Não foi possível carregar as categorias do filtro.</p>
          <LabelButton
            size="sm"
            variant="outline"
            onClick={() => {
              void options.refetch().catch(() => {})
            }}
          >
            Tentar novamente
          </LabelButton>
        </div>
      )}
      {notice && (
        <p role="status" className="text-sm text-brand-base">
          {notice}
        </p>
      )}
      {error ? (
        <div
          role="alert"
          className="flex flex-col items-start gap-4 rounded-xl border border-gray-200 bg-white p-6"
        >
          <p className="text-sm text-gray-600">
            Não foi possível carregar as transações. Tente novamente.
          </p>
          <LabelButton
            variant="outline"
            onClick={() => {
              void refetch().catch(() => {})
            }}
          >
            Tentar novamente
          </LabelButton>
        </div>
      ) : (
        <TransactionTable
          result={data?.getTransactions}
          loading={loading}
          onPageChange={(page) =>
            setFilters((previous) => ({ ...previous, page }))
          }
          onDelete={(transaction) => {
            setNotice("")
            setSelected(transaction)
          }}
          onEdit={(transaction) => {
            setNotice("")
            setEditor({ transaction })
          }}
        />
      )}
      <DeleteConfirmation
        open={Boolean(selected)}
        title="Excluir transação?"
        description={`Deseja excluir a transação “${selected?.description ?? ""}”? Esta ação não pode ser desfeita.`}
        onClose={() => setSelected(null)}
        onConfirm={async () => {
          if (!selected) return
          await deleteEntity("transaction", selected.id)
          if (data?.getTransactions.items.length === 1 && filters.page > 1)
            setFilters((previous) => ({ ...previous, page: previous.page - 1 }))
          setNotice("Transação excluída com sucesso.")
        }}
      />
      <TransactionModal
        open={editor !== null}
        transaction={editor?.transaction}
        onClose={() => setEditor(null)}
        onSaved={() => {
          setNotice("Transação salva com sucesso.")
          setFilters((previous) => ({ ...previous, page: 1 }))
        }}
      />
    </main>
  )
}
