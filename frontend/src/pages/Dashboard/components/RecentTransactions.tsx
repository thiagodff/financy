import { ChevronRight, Plus } from "lucide-react"
import { Link } from "react-router-dom"
import type { Transaction } from "@/types/finance"
import { DashboardAction } from "./DashboardAction"
import { TransactionRow } from "./TransactionRow"

export function RecentTransactions({
  transactions,
  onCreate,
}: {
  transactions: Transaction[]
  onCreate: () => void
}) {
  const recent = [...transactions]
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
    .slice(0, 5)

  return (
    <section
      aria-labelledby="recent-transactions-title"
      className="min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white lg:col-span-2"
    >
      <div className="flex items-center justify-between gap-3 border-b border-gray-200 p-5">
        <h2
          id="recent-transactions-title"
          className="text-xs leading-4 font-medium tracking-wider text-gray-500 uppercase"
        >
          Transações recentes
        </h2>
        <DashboardAction
          disabled={false}
          title="Ver todas as transações"
          render={<Link to="/transactions" />}
          nativeButton={false}
          role="link"
        >
          Ver todas
          <ChevronRight aria-hidden />
        </DashboardAction>
      </div>
      {recent.length ? (
        <ul className="divide-y divide-gray-200">
          {recent.map((transaction) => (
            <TransactionRow key={transaction.id} transaction={transaction} />
          ))}
        </ul>
      ) : (
        <p className="p-5 text-sm leading-6 text-gray-500">
          Você ainda não tem transações cadastradas.
        </p>
      )}
      <div className="flex justify-center border-t border-gray-200 p-5">
        <DashboardAction
          disabled={false}
          title="Nova transação"
          onClick={onCreate}
        >
          <Plus aria-hidden />
          Nova transação
        </DashboardAction>
      </div>
    </section>
  )
}
