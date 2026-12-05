import {
  AlertTriangle,
  CheckCircle2,
  CircleDashed,
  HelpCircle,
  Info,
} from "lucide-react"

import type { EvidenceMapping, EvidenceStatus } from "@/api/client"
import { SectionCard } from "@/components/app/SectionCard"
import { EVIDENCE_STATUS } from "@/lib/labels"
import { cn } from "@/lib/utils"

const STATUS_ORDER = Object.keys(EVIDENCE_STATUS) as EvidenceStatus[]

const STATUS_ICON: Record<EvidenceStatus, typeof CheckCircle2> = {
  supported: CheckCircle2,
  insufficient: AlertTriangle,
  not_found: CircleDashed,
  uncertain: HelpCircle,
}

type EvidenceSummaryProps = {
  requirementsCount: number
  evidenceMappings: EvidenceMapping[]
  limitations: string[]
}

export function EvidenceSummary({
  requirementsCount,
  evidenceMappings,
  limitations,
}: EvidenceSummaryProps) {
  const counts: Record<EvidenceStatus, number> = {
    supported: 0,
    insufficient: 0,
    not_found: 0,
    uncertain: 0,
  }
  for (const mapping of evidenceMappings) {
    counts[mapping.status] += 1
  }

  const barTotal = Math.max(requirementsCount, evidenceMappings.length, 1)
  const distributionLabel = `Distribusi status bukti: ${STATUS_ORDER.map(
    (status) => `${EVIDENCE_STATUS[status].label} ${counts[status]}`
  ).join(", ")} dari ${requirementsCount} persyaratan`

  return (
    <SectionCard
      title="Ringkasan Analisis Keterampilan"
      description={`Pemetaan bukti CV terhadap persyaratan lowongan (${requirementsCount} persyaratan)`}
    >
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {STATUS_ORDER.map((status) => {
            const meta = EVIDENCE_STATUS[status]
            const Icon = STATUS_ICON[status]
            const count = counts[status]

            return (
              <div
                key={status}
                className={cn(
                  "flex flex-col justify-between gap-2 rounded-xl border p-4",
                  meta.badgeClassName
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-3xl font-bold tracking-tight tabular-nums">
                    {String(count).padStart(2, "0")}
                  </span>
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                </div>
                <div className="space-y-0.5">
                  <p className="text-sm font-semibold text-foreground">
                    {meta.label}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {count} dari {requirementsCount} persyaratan
                  </p>
                </div>
              </div>
            )
          })}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-medium text-foreground">
              Distribusi status bukti
            </span>
            <span className="text-muted-foreground tabular-nums">
              {requirementsCount} persyaratan
            </span>
          </div>
          <div
            role="img"
            aria-label={distributionLabel}
            className="flex h-3 w-full overflow-hidden rounded-full bg-muted"
          >
            {STATUS_ORDER.map((status) => {
              const count = counts[status]
              if (count === 0) {
                return null
              }

              return (
                <div
                  key={status}
                  className={cn("h-full", EVIDENCE_STATUS[status].barClassName)}
                  style={{ width: `${(count / barTotal) * 100}%` }}
                />
              )
            })}
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-border bg-cream/60 p-4">
          <Info
            className="mt-0.5 size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          <div className="min-w-0 space-y-2 text-sm text-foreground">
            <p className="leading-relaxed">
              <span className="font-semibold">Catatan penting:</span>{" "}
              keterampilan berstatus Belum Ditemukan belum tentu tidak kamu
              kuasai. Evaluasi ini membandingkan teks CV dengan deskripsi
              lowongan, bukan menilai kemampuanmu.
            </p>
            {limitations.length > 0 && (
              <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
                {limitations.map((limitation, index) => (
                  <li key={`${index}-${limitation}`}>{limitation}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </SectionCard>
  )
}
