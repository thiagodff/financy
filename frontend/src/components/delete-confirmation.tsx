import { useRef, useState } from "react"
import { AlertDialog } from "@base-ui/react/alert-dialog"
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
    <AlertDialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !submitting.current) {
          setError(false)
          onClose()
        }
      }}
    >
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 z-40 bg-black/40" />
        <AlertDialog.Popup
          initialFocus={cancelRef}
          className="fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] max-w-md -translate-x-1/2 -translate-y-1/2 flex-col gap-6 overflow-y-auto rounded-xl border border-gray-200 bg-white p-6 outline-none sm:p-8"
        >
          <div className="flex size-10 items-center justify-center rounded-lg bg-red-light text-danger">
            <Trash2 aria-hidden className="size-5" />
          </div>
          <div className="space-y-2">
            <AlertDialog.Title className="text-xl leading-7 font-semibold">
              {title}
            </AlertDialog.Title>
            <AlertDialog.Description className="text-sm leading-6 break-words text-gray-600">
              {description}
            </AlertDialog.Description>
          </div>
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
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
