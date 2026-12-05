import { useState } from "react"
import { AlertCircle, LoaderCircle } from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

export type ConfirmAction = "end_session" | "sign_out" | "delete_account"

type DialogCopy = {
  title: string
  description: string
  confirmLabel: string
  variant: "default" | "destructive"
}

const DIALOG_COPY: Record<ConfirmAction, DialogCopy> = {
  end_session: {
    title: "Akhiri sesi analisis?",
    description:
      "CV, hasil analisis, dan rekomendasi di sesi ini akan dihapus dan tidak bisa dikembalikan.",
    confirmLabel: "Akhiri sesi",
    variant: "destructive",
  },
  sign_out: {
    title: "Keluar dari FixKarier?",
    description:
      "Sesi analisis di perangkat ini ikut dihapus. Perangkat lain tetap masuk.",
    confirmLabel: "Keluar",
    variant: "default",
  },
  delete_account: {
    title: "Hapus akun?",
    description:
      "Akun, sesi login, dan semua sesi analisis kamu akan dihapus. Tindakan ini tidak bisa dibatalkan.",
    confirmLabel: "Hapus akun",
    variant: "destructive",
  },
}

type ConfirmDialogProps = {
  action: ConfirmAction | null
  onClose: () => void
  onConfirm: (action: ConfirmAction) => Promise<void>
}

export function ConfirmDialog({
  action,
  onClose,
  onConfirm,
}: ConfirmDialogProps) {
  const [isProcessing, setIsProcessing] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const copy = action ? DIALOG_COPY[action] : null

  function handleOpenChange(open: boolean) {
    if (!open && !isProcessing) {
      setErrorMessage(null)
      onClose()
    }
  }

  async function handleConfirm(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault()
    if (!action || isProcessing) return

    setIsProcessing(true)
    setErrorMessage(null)

    try {
      await onConfirm(action)
      onClose()
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Gagal memproses. Coba lagi."
      )
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <AlertDialog open={action !== null} onOpenChange={handleOpenChange}>
      {copy && (
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{copy.title}</AlertDialogTitle>
            <AlertDialogDescription>{copy.description}</AlertDialogDescription>
          </AlertDialogHeader>

          {errorMessage && (
            <Alert variant="destructive">
              <AlertCircle aria-hidden="true" />
              <AlertDescription>{errorMessage}</AlertDescription>
            </Alert>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={isProcessing}
              className="h-11 rounded-xl px-5 font-semibold"
            >
              Batal
            </AlertDialogCancel>
            <AlertDialogAction
              variant={copy.variant}
              disabled={isProcessing}
              onClick={handleConfirm}
              className="h-11 rounded-xl px-5 font-semibold"
            >
              {isProcessing ? (
                <>
                  <LoaderCircle
                    className="size-4 motion-safe:animate-spin"
                    aria-hidden="true"
                  />
                  Memproses…
                </>
              ) : (
                copy.confirmLabel
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      )}
    </AlertDialog>
  )
}
