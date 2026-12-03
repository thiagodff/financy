import { apolloClient } from "@/lib/graphql/apollo"
import {
  DELETE_CATEGORY,
  DELETE_TRANSACTION,
} from "@/lib/graphql/mutations/Delete"

export async function deleteEntity(
  type: "transaction" | "category",
  id: string
) {
  const deleted =
    type === "transaction"
      ? (
          await apolloClient.mutate({
            mutation: DELETE_TRANSACTION,
            variables: { id },
          })
        ).data?.deleteTransaction
      : (
          await apolloClient.mutate({
            mutation: DELETE_CATEGORY,
            variables: { id },
          })
        ).data?.deleteCategory
  if (!deleted) throw new Error("Deletion failed")
  apolloClient.cache.evict({ id: "ROOT_QUERY", fieldName: "getTransactions" })
  apolloClient.cache.evict({
    id: "ROOT_QUERY",
    fieldName: "getTransactionsSummary",
  })
  apolloClient.cache.evict({ id: "ROOT_QUERY", fieldName: "getCategories" })
  apolloClient.cache.gc()
  void apolloClient.refetchQueries({ include: "active" }).catch(() => {})
}
