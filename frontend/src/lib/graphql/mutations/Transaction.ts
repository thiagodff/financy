import { gql, type TypedDocumentNode } from "@apollo/client"
import type { Transaction } from "@/types/finance"

export interface TransactionInput {
  description: string
  type: Transaction["type"]
  amount: number
  date: string
  categoryId?: string | null
}

export const CREATE_TRANSACTION: TypedDocumentNode<
  { createTransaction: { id: string } },
  { data: TransactionInput & { idempotencyKey: string } }
> = gql`
  mutation CreateTransaction($data: CreateTransactionInput!) {
    createTransaction(data: $data) {
      id
    }
  }
`

export const UPDATE_TRANSACTION: TypedDocumentNode<
  { updateTransaction: { id: string } },
  { id: string; data: TransactionInput }
> = gql`
  mutation UpdateTransaction($id: String!, $data: UpdateTransactionInput!) {
    updateTransaction(id: $id, data: $data) {
      id
    }
  }
`
