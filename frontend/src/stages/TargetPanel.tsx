import { useId, useState, type FormEvent } from "react"
import { useMutation } from "@tanstack/react-query"
import { AlertCircle, LoaderCircle } from "lucide-react"

import type { AnalysisRequest } from "@/api/client"
import { SectionCard } from "@/components/app/SectionCard"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { STAGES } from "@/lib/stages"

const MAX_JOB_DESCRIPTION_LENGTH = 15000
const ANALYSIS_FAILED_MESSAGE =
  "Analisis belum berhasil diproses. Periksa kembali posisi dan persyaratan lowongan, lalu coba lagi."
const JD_PLACEHOLDER = `Contoh:
- Pendidikan minimal S1 semua jurusan
- Menguasai SQL dan Microsoft Excel
- Terbiasa membuat dashboard dengan Power BI atau Tableau
- Mampu menyampaikan hasil analisis dengan jelas`
const characterCountFormatter = new Intl.NumberFormat("id-ID")

export type TargetPanelProps = {
  hasAnalysis: boolean
  target: AnalysisRequest | null
  analysisFailed: boolean
  onSubmit: (body: AnalysisRequest) => Promise<void>
}

export function TargetPanel({
  hasAnalysis,
  target,
  analysisFailed,
  onSubmit,
}: TargetPanelProps) {
  const stage = STAGES[2]
  const titleId = useId()
  const titleErrorId = useId()
  const jdId = useId()
  const jdDescriptionId = useId()
  const jdErrorId = useId()

  const [targetTitle, setTargetTitle] = useState(target?.target_title ?? "")
  const [jobDescription, setJobDescription] = useState(
    target?.job_description ?? ""
  )
  const [touchedTitle, setTouchedTitle] = useState(false)
  const [touchedJd, setTouchedJd] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const mutation = useMutation({
    mutationFn: onSubmit,
  })

  const trimmedTitle = targetTitle.trim()
  const trimmedJd = jobDescription.trim()

  const titleError =
    (touchedTitle || submitted) && trimmedTitle.length === 0
      ? "Isi posisi yang ingin kamu lamar."
      : null
  const jdError =
    (touchedJd || submitted) && trimmedJd.length === 0
      ? "Tempel persyaratan lowongan."
      : null

  const jdDescribedBy = jdError
    ? `${jdDescriptionId} ${jdErrorId}`
    : jdDescriptionId

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    if (!trimmedTitle || !trimmedJd || mutation.isPending) return

    const body: AnalysisRequest = {
      target_title: trimmedTitle,
      job_description: trimmedJd,
      locale: "id-ID",
    }
    mutation.mutate(body)
  }

  return (
    <SectionCard
      eyebrow={`Langkah ${stage.code}`}
      title={stage.title}
      description={stage.description}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <Field
          data-invalid={!!titleError || undefined}
          data-disabled={mutation.isPending || undefined}
        >
          <FieldLabel htmlFor={titleId}>Posisi yang ingin kamu lamar</FieldLabel>
          <Input
            id={titleId}
            type="text"
            value={targetTitle}
            disabled={mutation.isPending}
            placeholder="Contoh: Analis Data Junior"
            aria-invalid={!!titleError}
            aria-describedby={titleError ? titleErrorId : undefined}
            onChange={(event) => setTargetTitle(event.target.value)}
            onBlur={() => setTouchedTitle(true)}
            className="h-11 rounded-xl"
          />
          {titleError && (
            <FieldError id={titleErrorId}>{titleError}</FieldError>
          )}
        </Field>

        <Field
          data-invalid={!!jdError || undefined}
          data-disabled={mutation.isPending || undefined}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <FieldLabel htmlFor={jdId}>Persyaratan lowongan</FieldLabel>
            <span
              aria-live="polite"
              className="text-xs text-muted-foreground tabular-nums"
            >
              {characterCountFormatter.format(jobDescription.length)} /{" "}
              {characterCountFormatter.format(MAX_JOB_DESCRIPTION_LENGTH)}{" "}
              karakter
            </span>
          </div>
          <Textarea
            id={jdId}
            rows={12}
            maxLength={MAX_JOB_DESCRIPTION_LENGTH}
            value={jobDescription}
            disabled={mutation.isPending}
            aria-invalid={!!jdError}
            aria-describedby={jdDescribedBy}
            placeholder={JD_PLACEHOLDER}
            onChange={(event) => setJobDescription(event.target.value)}
            onBlur={() => setTouchedJd(true)}
            className="min-h-64 rounded-xl"
          />
          <FieldDescription id={jdDescriptionId}>
            Salin bagian kualifikasi atau persyaratan pelamar dari lowongan. Boleh juga seluruh teks lowongan.
          </FieldDescription>
          {jdError && <FieldError id={jdErrorId}>{jdError}</FieldError>}
        </Field>

        {(mutation.error || analysisFailed) && (
          <Alert variant="destructive">
            <AlertCircle aria-hidden="true" />
            <AlertDescription>
              {mutation.error?.message ?? ANALYSIS_FAILED_MESSAGE}
            </AlertDescription>
          </Alert>
        )}

        {hasAnalysis && (
          <p className="text-sm text-muted-foreground">
            Sesi ini sudah punya hasil analisis. Memulai analisis baru akan
            mengganti hasil analisis dan rekomendasi sebelumnya.
          </p>
        )}

        <div>
          <Button
            type="submit"
            size="lg"
            disabled={mutation.isPending}
            className="h-11 rounded-xl px-5 font-semibold"
          >
            {mutation.isPending ? (
              <>
                <LoaderCircle
                  className="size-4 motion-safe:animate-spin"
                  aria-hidden="true"
                />
                Mengirim…
              </>
            ) : (
              "Mulai analisis"
            )}
          </Button>
        </div>
      </form>
    </SectionCard>
  )
}
