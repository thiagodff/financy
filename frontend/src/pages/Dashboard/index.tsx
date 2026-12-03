import { useQuery } from "@apollo/client/react"
import { useState } from "react"
import { TransactionModal } from "@/components/transaction-modal"
import { CircleArrowDown, CircleArrowUp, Wallet } from "lucide-react"
import { LabelButton } from "@/components/label-button"
import { GET_DASHBOARD } from "@/lib/graphql/queries/Dashboard"
import type { DashboardData } from "@/types/finance"
import { SummaryCard } from "./components/SummaryCard"
import { RecentTransactions } from "./components/RecentTransactions"
import { CategoryOverview } from "./components/CategoryOverview"

export function Dashboard() {
  const [creating, setCreating] = useState(false)
  const { data, loading, error, refetch } = useQuery(GET_DASHBOARD, {
    fetchPolicy: "network-only",
  })

  return (
    <main className="flex flex-col gap-6 py-12">
      <h1 className="sr-only">Dashboard</h1>
      {loading && !data ? (
        <>
          <p role="status" className="sr-only">
            Carregando dashboard...
          </p>
          <div aria-hidden className="grid gap-6 lg:grid-cols-3">
            {[0, 1, 2].map((key) => (
              <div
                key={key}
                className="flex animate-pulse flex-col gap-4 rounded-xl border border-gray-200 bg-white p-6"
              >
                <span className="h-5 w-1/2 rounded bg-gray-200" />
                <span className="h-8 w-3/4 rounded bg-gray-200" />
              </div>
            ))}
          </div>
        </>
      ) : error || !data ? (
        <div
          role="alert"
          className="flex flex-col items-start gap-4 rounded-xl border border-gray-200 bg-white p-5"
        >
          <p className="text-sm text-gray-600">
            Não foi possível carregar o dashboard. Tente novamente.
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
        <DashboardContent data={data} onCreate={() => setCreating(true)} />
      )}
      <TransactionModal open={creating} onClose={() => setCreating(false)} />
    </main>
  )
}

function DashboardContent({
  data,
  onCreate,
}: {
  data: DashboardData
  onCreate: () => void
}) {
  const summary = data.getTransactionsSummary
  return (
    <>
      <div className="grid gap-6 lg:grid-cols-3">
        <SummaryCard
          title="Saldo total"
          value={summary.balance}
          icon={Wallet}
          iconClassName="text-purple-base"
        />
        <SummaryCard
          title="Receitas do mês"
          value={summary.monthlyIncome}
          icon={CircleArrowUp}
          iconClassName="text-brand-base"
        />
        <SummaryCard
          title="Despesas do mês"
          value={summary.monthlyExpense}
          icon={CircleArrowDown}
          iconClassName="text-danger"
        />
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-3">
        <RecentTransactions
          transactions={data.getTransactions.items}
          onCreate={onCreate}
        />
        <CategoryOverview categories={data.getCategories} />
      </div>
    </>
  )
}
