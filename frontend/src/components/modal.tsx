import type { ReactNode, RefObject } from "react"
import { Dialog } from "@base-ui/react/dialog"
import { X } from "lucide-react"
import { IconButton } from "@/components/icon-button"

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  busy = false,
  initialFocus,
  role = "dialog",
}: {
  open: boolean
  onClose: () => void
  title: string
  description: string
  children: ReactNode
  busy?: boolean
  initialFocus?: RefObject<HTMLElement | null>
  role?: "dialog" | "alertdialog"
}) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen, details) => {
        if (busy) {
          details.cancel()
          return
        }
        if (!nextOpen) onClose()
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop
          data-slot="modal-backdrop"
          className="fixed inset-0 z-40 bg-black/20"
        />
        <Dialog.Popup
          role={role}
          initialFocus={initialFocus}
          aria-busy={busy}
          className="fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] max-w-md -translate-x-1/2 -translate-y-1/2 flex-col gap-6 overflow-y-auto rounded-xl border border-gray-200 bg-white p-6 outline-none"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 space-y-1">
              <Dialog.Title className="text-base leading-6 font-semibold">
                {title}
              </Dialog.Title>
              <Dialog.Description className="text-sm leading-5 text-gray-600">
                {description}
              </Dialog.Description>
            </div>
            <IconButton
              icon={X}
              aria-label="Fechar modal"
              disabled={busy}
              onClick={onClose}
              className="shrink-0"
            />
          </div>
          {children}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
