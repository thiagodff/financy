import { apolloClient } from "@/lib/graphql/apollo"

export function refreshFinance() {
  for (const fieldName of [
    "getTransactions",
    "getTransactionsSummary",
    "getCategories",
  ]) {
    apolloClient.cache.evict({ id: "ROOT_QUERY", fieldName })
  }
  apolloClient.cache.gc()
  void apolloClient.refetchQueries({ include: "active" }).catch(() => {})
}
