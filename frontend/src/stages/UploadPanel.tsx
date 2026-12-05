import { useId, useState, type ChangeEvent, type FormEvent } from "react"
import { useMutation } from "@tanstack/react-query"
import { AlertCircle, FileUp, LoaderCircle } from "lucide-react"

import { SectionCard } from "@/components/app/SectionCard"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { STAGES } from "@/lib/stages"
import { cn } from "@/lib/utils"

const MAX_FILE_BYTES = 10 * 1024 * 1024
const ACCEPTED_MIME_TYPES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
])
const ACCEPTED_EXTENSION = /\.(pdf|docx)$/i

const fileSizeFormatter = new Intl.NumberFormat("id-ID", {
  maximumFractionDigits: 1,
})

function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${fileSizeFormatter.format(bytes / (1024 * 1024))} MB`
  }
  return `${fileSizeFormatter.format(bytes / 1024)} KB`
}

function isAcceptedFile(file: File): boolean {
  if (ACCEPTED_MIME_TYPES.has(file.type)) {
    return true
  }
  if (!file.type || file.type === "application/octet-stream") {
    return ACCEPTED_EXTENSION.test(file.name)
  }
  return false
}

export type UploadPanelProps = {
  hasCv: boolean
  onUpload: (file: File) => Promise<void>
}

export function UploadPanel({ hasCv, onUpload }: UploadPanelProps) {
  const stage = STAGES[0]
  const fileInputId = useId()
  const fileDescriptionId = useId()
  const fileErrorId = useId()
  const consentId = useId()

  const [file, setFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)
  const [consent, setConsent] = useState(false)

  const mutation = useMutation({
    mutationFn: onUpload,
  })

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const picked = event.target.files?.[0]
    event.target.value = ""
    if (!picked) return

    mutation.reset()

    if (!isAcceptedFile(picked)) {
      setFile(null)
      setFileError("Format file harus PDF atau DOCX.")
      return
    }

    if (picked.size > MAX_FILE_BYTES) {
      setFile(null)
      setFileError("Ukuran file melebihi 10 MB.")
      return
    }

    setFileError(null)
    setFile(picked)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!file || !consent || mutation.isPending) return
    mutation.mutate(file)
  }

  const fileDescribedBy = fileError
    ? `${fileDescriptionId} ${fileErrorId}`
    : fileDescriptionId

  return (
    <SectionCard
      eyebrow={`Langkah ${stage.code}`}
      title={stage.title}
      description={stage.description}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <Field
          data-invalid={!!fileError || undefined}
          data-disabled={mutation.isPending || undefined}
        >
          <FieldLabel
            htmlFor={fileInputId}
            className={cn(
              "flex min-h-44 cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-primary/30 bg-cream/40 px-6 py-8 text-center transition-colors hover:border-primary hover:bg-secondary/40 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2",
              fileError && "border-destructive",
              mutation.isPending && "cursor-not-allowed opacity-60"
            )}
          >
            <input
              id={fileInputId}
              type="file"
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              disabled={mutation.isPending}
              aria-invalid={!!fileError}
              aria-describedby={fileDescribedBy}
              onChange={handleFileChange}
              className="sr-only"
            />
            <span
              className="flex size-12 items-center justify-center rounded-full bg-secondary text-primary"
              aria-hidden="true"
            >
              <FileUp className="size-5" />
            </span>

            {file ? (
              <span className="flex flex-col items-center gap-1">
                <span className="text-sm font-semibold break-all text-foreground">
                  {file.name}
                </span>
                <span className="text-xs font-normal text-muted-foreground">
                  {formatFileSize(file.size)}
                </span>
                <span className="mt-1 text-sm font-semibold text-primary underline underline-offset-4">
                  Ganti file
                </span>
              </span>
            ) : (
              <span className="text-sm font-semibold text-foreground">
                Pilih file CV
              </span>
            )}
          </FieldLabel>

          <FieldDescription id={fileDescriptionId}>
            PDF atau DOCX berbasis teks, maksimal 10 MB dan 10 halaman. PDF
            hasil scan tidak bisa dibaca.
          </FieldDescription>

          {fileError && <FieldError id={fileErrorId}>{fileError}</FieldError>}
        </Field>

        <Field
          orientation="horizontal"
          data-disabled={mutation.isPending || undefined}
          className="min-h-11 items-start gap-3 rounded-xl border border-border bg-cream/40 p-4"
        >
          <Checkbox
            id={consentId}
            checked={consent}
            disabled={mutation.isPending}
            onCheckedChange={(checked) => setConsent(checked === true)}
            className="mt-0.5"
          />
          <FieldLabel
            htmlFor={consentId}
            className="cursor-pointer text-sm leading-relaxed font-normal text-foreground"
          >
            Saya setuju CV dan persyaratan lowongan dikirim ke AI Google untuk dianalisis, atau ke OpenAI jika Google gagal. CV tidak disimpan permanen.
          </FieldLabel>
        </Field>

        {mutation.error && (
          <Alert variant="destructive">
            <AlertCircle aria-hidden="true" />
            <AlertDescription>{mutation.error.message}</AlertDescription>
          </Alert>
        )}

        <div className="space-y-3">
          {hasCv && (
            <p className="text-sm text-muted-foreground">
              CV sudah diunggah di sesi ini. Mengunggah ulang akan mengganti CV
              dan analisis sebelumnya.
            </p>
          )}

          <Button
            type="submit"
            size="lg"
            disabled={!file || !consent || mutation.isPending}
            className="h-11 rounded-xl px-5 font-semibold"
          >
            {mutation.isPending ? (
              <>
                <LoaderCircle
                  className="size-4 motion-safe:animate-spin"
                  aria-hidden="true"
                />
                Mengunggah dan membaca CV…
              </>
            ) : (
              "Unggah dan proses CV"
            )}
          </Button>
        </div>
      </form>
    </SectionCard>
  )
}
