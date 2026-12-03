import { useRef, useState } from "react"
import { Modal } from "@/components/modal"
import { Trash2 } from "lucide-react"
import { LabelButton } from "@/components/label-button"

export function DeleteConfirmation({
  open,
  title,
  description,
  onClose,
  onConfirm,
}: {
  open: boolean
  title: string
  description: string
  onClose: () => void
  onConfirm: () => Promise<void>
}) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState(false)
  const submitting = useRef(false)
  const cancelRef = useRef<HTMLButtonElement>(null)

  async function confirm() {
    if (submitting.current) return
    submitting.current = true
    setPending(true)
    setError(false)
    try {
      await onConfirm()
      onClose()
    } catch {
      setError(true)
    } finally {
      submitting.current = false
      setPending(false)
    }
  }

  return (
    <Modal
      open={open}
      title={title}
      description={description}
      busy={pending}
      initialFocus={cancelRef}
      role="alertdialog"
      onClose={() => {
        setError(false)
        onClose()
      }}
    >
      {error && (
        <p role="alert" className="text-sm text-danger">
          Não foi possível excluir. Tente novamente.
        </p>
      )}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <LabelButton
          ref={cancelRef}
          variant="outline"
          disabled={pending}
          onClick={() => {
            setError(false)
            onClose()
          }}
        >
          Cancelar
        </LabelButton>
        <LabelButton
          icon={Trash2}
          disabled={pending}
          className="bg-danger enabled:hover:bg-red-dark"
          onClick={() => void confirm()}
        >
          {pending ? "Excluindo..." : "Excluir"}
        </LabelButton>
      </div>
    </Modal>
  )
}
