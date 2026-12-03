import { useRef, useState, type RefObject, type SubmitEvent } from "react"
import { useQuery } from "@apollo/client/react"
import { CircleArrowDown, CircleArrowUp } from "lucide-react"
import { Input } from "@/components/input"
import { LabelButton } from "@/components/label-button"
import { Modal } from "@/components/modal"
import { apolloClient } from "@/lib/graphql/apollo"
import {
  CREATE_TRANSACTION,
  UPDATE_TRANSACTION,
  type TransactionInput,
} from "@/lib/graphql/mutations/Transaction"
import { GET_CATEGORY_OPTIONS } from "@/lib/graphql/queries/Transactions"
import { refreshFinance } from "@/lib/refresh-finance"
import { cn } from "@/lib/utils"
import type { Transaction } from "@/types/finance"

export function TransactionModal({
  open,
  transaction,
  onClose,
  onSaved,
}: {
  open: boolean
  transaction?: Transaction
  onClose: () => void
  onSaved?: () => void
}) {
  const [pending, setPending] = useState(false)
  const descriptionRef = useRef<HTMLInputElement>(null)
  return (
    <Modal
      open={open}
      onClose={onClose}
      busy={pending}
      title={transaction ? "Editar transação" : "Nova transação"}
      description={
        transaction
          ? "Atualize sua despesa ou receita"
          : "Registre sua despesa ou receita"
      }
      initialFocus={descriptionRef}
    >
      <TransactionForm
        key={transaction?.id ?? "new"}
        transaction={transaction}
        pending={pending}
        onPendingChange={setPending}
        descriptionRef={descriptionRef}
        onSaved={() => {
          onSaved?.()
          onClose()
          refreshFinance()
        }}
      />
    </Modal>
  )
}

function TransactionForm({
  transaction,
  pending,
  onPendingChange,
  descriptionRef,
  onSaved,
}: {
  transaction?: Transaction
  pending: boolean
  onPendingChange: (pending: boolean) => void
  descriptionRef: RefObject<HTMLInputElement | null>
  onSaved: () => void
}) {
  const [type, setType] = useState<Transaction["type"]>(
    transaction?.type ?? "expense"
  )
  const [amount, setAmount] = useState(() =>
    (transaction?.amount ?? 0).toLocaleString("pt-BR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  )
  const [category, setCategory] = useState(
    transaction ? (transaction.category?.id ?? "none") : ""
  )
  const [error, setError] = useState("")
  const submitting = useRef(false)
  const previousRequest = useRef<{ signature: string; key: string } | null>(
    null
  )
  const options = useQuery(GET_CATEGORY_OPTIONS)

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return
    const form = new FormData(event.currentTarget)
    const description = String(form.get("description") ?? "").trim()
    const date = String(form.get("date") ?? "")
    const cents = Number(amount.replace(/\D/g, ""))
    if (!description || !date || !Number.isSafeInteger(cents) || cents <= 0) {
      setError("Preencha a descrição, a data e um valor maior que zero.")
      return
    }
    const parsedDate = new Date(`${date}T00:00:00.000Z`)
    if (
      !Number.isFinite(parsedDate.getTime()) ||
      parsedDate.toISOString().slice(0, 10) !== date
    ) {
      setError("Selecione uma data válida.")
      return
    }
    const data: TransactionInput = {
      description,
      type,
      amount: cents / 100,
      date: parsedDate.toISOString(),
      ...(category && category !== "none"
        ? { categoryId: category }
        : transaction
          ? { categoryId: null }
          : {}),
    }
    submitting.current = true
    onPendingChange(true)
    setError("")
    try {
      if (transaction) {
        const result = await apolloClient.mutate({
          mutation: UPDATE_TRANSACTION,
          variables: { id: transaction.id, data },
        })
        if (!result.data?.updateTransaction.id)
          throw new Error("Missing transaction")
      } else {
        const signature = JSON.stringify(data)
        if (previousRequest.current?.signature !== signature)
          previousRequest.current = { signature, key: crypto.randomUUID() }
        const result = await apolloClient.mutate({
          mutation: CREATE_TRANSACTION,
          variables: {
            data: { ...data, idempotencyKey: previousRequest.current.key },
          },
        })
        if (!result.data?.createTransaction.id)
          throw new Error("Missing transaction")
      }
      onSaved()
    } catch {
      setError("Não foi possível salvar a transação. Tente novamente.")
    } finally {
      submitting.current = false
      onPendingChange(false)
    }
  }

  return (
    <form onSubmit={submit} aria-busy={pending} className="flex flex-col gap-6">
      <fieldset
        disabled={pending}
        className="grid grid-cols-2 gap-2 rounded-xl border border-gray-200 p-2"
      >
        <legend className="sr-only">Tipo de transação</legend>
        {(
          [
            { value: "expense", label: "Despesa", Icon: CircleArrowDown },
            { value: "income", label: "Receita", Icon: CircleArrowUp },
          ] as const
        ).map(({ value, label, Icon }) => (
          <label
            key={value}
            className={cn(
              "flex h-11 cursor-pointer items-center justify-center gap-3 rounded-lg border text-base leading-6 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-base/30",
              type === value
                ? "bg-gray-100 text-gray-800"
                : "border-transparent text-gray-600",
              type === value &&
                (value === "expense" ? "border-danger" : "border-brand-base")
            )}
          >
            <input
              className="sr-only"
              type="radio"
              name="transaction-type"
              value={value}
              checked={type === value}
              onChange={() => setType(value)}
            />
            <Icon
              aria-hidden
              className={cn(
                "size-4",
                type === value
                  ? value === "expense"
                    ? "text-danger"
                    : "text-brand-base"
                  : "text-gray-400"
              )}
            />
            {label}
          </label>
        ))}
      </fieldset>
      <div className="flex flex-col gap-4">
        <Input
          ref={descriptionRef}
          label="Descrição"
          name="description"
          placeholder="Ex. Almoço no restaurante"
          defaultValue={transaction?.description ?? ""}
          disabled={pending}
          required
        />
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Data"
            name="date"
            type="date"
            defaultValue={transaction?.date.slice(0, 10) ?? ""}
            disabled={pending}
            required
          />
          <Input
            label="Valor"
            name="amount"
            inputMode="decimal"
            value={amount}
            leftAdornment={
              <span aria-hidden className="shrink-0 text-gray-800">
                R$
              </span>
            }
            onChange={(event) => {
              const digits = event.target.value.replace(/\D/g, "")
              if (digits.length <= 15)
                setAmount(
                  (Number(digits || "0") / 100).toLocaleString("pt-BR", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })
                )
            }}
            disabled={pending}
            required
          />
        </div>
        <Input
          variant="select"
          label="Categoria"
          placeholder="Selecione"
          value={category || null}
          onValueChange={(value) => setCategory(value ?? "")}
          disabled={pending || options.loading || Boolean(options.error)}
          options={[
            { value: "none", label: "Sem categoria" },
            ...[...(options.data?.getCategories ?? [])]
              .sort((a, b) => a.title.localeCompare(b.title, "pt-BR"))
              .map((item) => ({ value: item.id, label: item.title })),
          ]}
        />
        {options.error && (
          <div role="alert" className="space-y-2 text-sm text-danger">
            <p>Não foi possível carregar as categorias.</p>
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
      </div>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <LabelButton type="submit" disabled={pending || options.loading}>
        {pending ? "Salvando..." : "Salvar"}
      </LabelButton>
    </form>
  )
}
