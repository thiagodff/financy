import { useRef, useState, type RefObject, type SubmitEvent } from "react"
import { Input } from "@/components/input"
import { LabelButton } from "@/components/label-button"
import { Modal } from "@/components/modal"
import { categoryIconOptions, getCategoryIcon } from "@/lib/category-icons"
import { getCategoryColor } from "@/lib/categories"
import { apolloClient } from "@/lib/graphql/apollo"
import {
  CREATE_CATEGORY,
  UPDATE_CATEGORY,
} from "@/lib/graphql/mutations/Category"
import { refreshFinance } from "@/lib/refresh-finance"
import { cn } from "@/lib/utils"
import type { Category } from "@/types/finance"

const colorOptions = [
  { value: "green", label: "Verde", className: "bg-green-base" },
  { value: "blue", label: "Azul", className: "bg-blue-base" },
  { value: "purple", label: "Roxo", className: "bg-purple-base" },
  { value: "pink", label: "Rosa", className: "bg-pink-base" },
  { value: "red", label: "Vermelho", className: "bg-red-base" },
  { value: "orange", label: "Laranja", className: "bg-orange-base" },
  { value: "yellow", label: "Amarelo", className: "bg-yellow-base" },
]

export function CategoryModal({
  open,
  category,
  onClose,
  onSaved,
}: {
  open: boolean
  category?: Category
  onClose: () => void
  onSaved?: () => void
}) {
  const [pending, setPending] = useState(false)
  const titleRef = useRef<HTMLInputElement>(null)
  return (
    <Modal
      open={open}
      title={category ? "Editar categoria" : "Nova categoria"}
      description="Organize suas transações com categorias"
      onClose={onClose}
      busy={pending}
      initialFocus={titleRef}
    >
      <CategoryForm
        key={category?.id ?? "new"}
        category={category}
        pending={pending}
        onPendingChange={setPending}
        titleRef={titleRef}
        onSaved={() => {
          onSaved?.()
          onClose()
          refreshFinance()
        }}
      />
    </Modal>
  )
}

function CategoryForm({
  category,
  pending,
  onPendingChange,
  titleRef,
  onSaved,
}: {
  category?: Category
  pending: boolean
  onPendingChange: (pending: boolean) => void
  titleRef: RefObject<HTMLInputElement | null>
  onSaved: () => void
}) {
  const [icon, setIcon] = useState(category?.icon ?? "briefcase-business")
  const [color, setColor] = useState(category?.color ?? "green")
  const [error, setError] = useState("")
  const submitting = useRef(false)
  const icons =
    category &&
    !categoryIconOptions.some((item) => item.value === category.icon)
      ? [
          {
            value: category.icon,
            label: "Ícone atual",
            Icon: getCategoryIcon(category.icon),
          },
          ...categoryIconOptions,
        ]
      : categoryIconOptions
  const colors =
    getCategoryColor(color) === "gray"
      ? [
          ...colorOptions,
          { value: "gray", label: "Cinza", className: "bg-gray-500" },
        ]
      : colorOptions

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return
    const form = new FormData(event.currentTarget)
    const title = String(form.get("title") ?? "").trim()
    const description = String(form.get("description") ?? "").trim()
    if (!title) {
      setError("Informe o título da categoria.")
      return
    }
    submitting.current = true
    onPendingChange(true)
    setError("")
    try {
      const data = { title, description, icon, color }
      if (category) {
        const result = await apolloClient.mutate({
          mutation: UPDATE_CATEGORY,
          variables: { id: category.id, data },
        })
        if (!result.data?.updateCategory.id) throw new Error("Missing category")
      } else {
        const result = await apolloClient.mutate({
          mutation: CREATE_CATEGORY,
          variables: { data },
        })
        if (!result.data?.createCategory.id) throw new Error("Missing category")
      }
      onSaved()
    } catch {
      setError("Não foi possível salvar a categoria. Tente novamente.")
    } finally {
      submitting.current = false
      onPendingChange(false)
    }
  }

  return (
    <form onSubmit={submit} aria-busy={pending} className="flex flex-col gap-4">
      <Input
        ref={titleRef}
        name="title"
        label="Título"
        placeholder="Ex. Alimentação"
        defaultValue={category?.title ?? ""}
        disabled={pending}
        required
      />
      <Input
        name="description"
        label="Descrição"
        placeholder="Descrição da categoria"
        helper="Opcional"
        defaultValue={category?.description ?? ""}
        disabled={pending}
      />
      <fieldset disabled={pending}>
        <legend className="mb-2 text-sm leading-5 font-medium text-gray-700">
          Ícone
        </legend>
        <div className="grid grid-cols-4 gap-2 min-[480px]:grid-cols-8">
          {icons.map(({ value, label, Icon }) => (
            <label
              key={value}
              className={cn(
                "flex h-10 cursor-pointer items-center justify-center rounded-lg border text-gray-500 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-base/30",
                icon === value
                  ? "border-brand-base bg-gray-100 text-gray-600"
                  : "border-gray-300"
              )}
            >
              <input
                type="radio"
                name="icon"
                value={value}
                aria-label={`Ícone ${label}`}
                checked={icon === value}
                onChange={() => setIcon(value)}
                className="sr-only"
              />
              <Icon aria-hidden className="size-5" />
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset disabled={pending}>
        <legend className="mb-2 text-sm leading-5 font-medium text-gray-700">
          Cor
        </legend>
        <div className="grid grid-cols-4 gap-2 min-[480px]:grid-cols-7">
          {colors.map(({ value, label, className }) => (
            <label
              key={value}
              className={cn(
                "flex h-8 cursor-pointer rounded-lg border p-1 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-base/30",
                getCategoryColor(color) === value
                  ? "border-brand-base bg-gray-100"
                  : "border-gray-300"
              )}
            >
              <input
                type="radio"
                name="color"
                value={value}
                aria-label={`Cor ${label}`}
                checked={getCategoryColor(color) === value}
                onChange={() => setColor(value)}
                className="sr-only"
              />
              <span aria-hidden className={cn("w-full rounded", className)} />
            </label>
          ))}
        </div>
      </fieldset>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <LabelButton type="submit" disabled={pending} className="mt-2">
        {pending ? "Salvando..." : "Salvar"}
      </LabelButton>
    </form>
  )
}
