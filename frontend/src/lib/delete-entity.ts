import { apolloClient } from "@/lib/graphql/apollo"
import { refreshFinance } from "@/lib/refresh-finance"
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
  refreshFinance()
}
