import { useEffect, useState } from "react"
import { apolloClient } from "@/lib/graphql/apollo"
import { GET_DASHBOARD } from "@/lib/graphql/queries/Dashboard"
import type { DashboardData } from "@/types/finance"

export function useDashboard() {
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<{
    data?: DashboardData
    loading: boolean
    error: boolean
  }>({ loading: true, error: false })

  useEffect(() => {
    const controller = new AbortController()
    let active = true
    async function load() {
      const transactions: DashboardData["getTransactions"] = []
      let categories: DashboardData["getCategories"] = []
      let page = 1
      let totalPages = 1
      do {
        const { data } = await apolloClient.query({
          query: GET_DASHBOARD,
          variables: { page },
          fetchPolicy: "network-only",
          context: {
            queryDeduplication: false,
            fetchOptions: { signal: controller.signal },
          },
        })
        if (!data) throw new Error("Missing dashboard data")
        categories = data.getCategories
        transactions.push(...data.getTransactions.items)
        totalPages = data.getTransactions.totalPages
        page++
      } while (page <= totalPages && !controller.signal.aborted)
      if (active)
        setState({
          data: { getCategories: categories, getTransactions: transactions },
          loading: false,
          error: false,
        })
    }
    void load().catch(() => {
      if (active) setState({ loading: false, error: true })
    })
    return () => {
      active = false
      controller.abort()
    }
  }, [attempt])

  return {
    ...state,
    refetch: () => {
      setState({ loading: true, error: false })
      setAttempt((value) => value + 1)
      return Promise.resolve()
    },
  }
}
