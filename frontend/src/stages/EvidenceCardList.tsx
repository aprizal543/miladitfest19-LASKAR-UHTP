import { ArrowRight, Check } from "lucide-react"

import type {
  EvidenceMapping,
  Requirement,
  SuggestedAction,
} from "@/api/client"
import { StatusBadge } from "@/components/app/StatusBadge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { IMPORTANCE_LABEL } from "@/lib/labels"

type ActionCellProps = {
  action: SuggestedAction | undefined
  onSelectStage: (stage: 2 | 3 | 5) => void
}

export function ActionCell({ action, onSelectStage }: ActionCellProps) {
  if (!action) {
    return <span className="text-sm text-muted-foreground">-</span>
  }

  if (action === "maintain") {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-success">
        <Check className="size-4 shrink-0" aria-hidden="true" />
        <span>Pertahankan</span>
      </span>
    )
  }

  if (action === "improve_cv") {
    return (
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="h-11 rounded-xl md:h-7"
        onClick={() => onSelectStage(2)}
      >
        Perbaiki di CV
        <ArrowRight className="size-3.5" aria-hidden="true" />
      </Button>
    )
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="h-11 rounded-xl md:h-7"
      onClick={() => onSelectStage(5)}
    >
      Atur rencana belajar
      <ArrowRight className="size-3.5" aria-hidden="true" />
    </Button>
  )
}

type EvidenceCardListProps = {
  requirements: Requirement[]
  evidenceMappings: EvidenceMapping[]
  onSelectStage: (stage: 2 | 3 | 5) => void
}

export function EvidenceCardList({
  requirements,
  evidenceMappings,
  onSelectStage,
}: EvidenceCardListProps) {
  const mappingByRequirementId = new Map(
    evidenceMappings.map((mapping) => [mapping.requirement_id, mapping])
  )

  return (
    <div className="space-y-3">
      {requirements.map((requirement) => {
        const mapping = mappingByRequirementId.get(requirement.requirement_id)
        const quotes = mapping?.validated_quotes ?? []

        return (
          <article
            key={requirement.requirement_id}
            className="space-y-3 rounded-xl border border-border bg-card p-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <h3 className="text-base font-semibold break-words text-foreground">
                  {requirement.text}
                </h3>
                {requirement.alternative_logic === "or" && (
                  <Badge variant="outline">Salah satu</Badge>
                )}
              </div>
              {mapping ? (
                <StatusBadge status={mapping.status} />
              ) : (
                <span className="text-xs text-muted-foreground">
                  Belum dipetakan
                </span>
              )}
            </div>

            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  Tingkat di lowongan
                </dt>
                <dd className="mt-1">
                  <Badge variant="secondary">
                    {IMPORTANCE_LABEL[requirement.importance]}
                  </Badge>
                </dd>
              </div>

              <div>
                <dt className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  Bukti dalam CV
                </dt>
                <dd className="mt-1">
                  {quotes.length > 0 ? (
                    <div className="space-y-1.5">
                      {quotes.map((quote, index) => (
                        <blockquote
                          key={`${requirement.requirement_id}-mobile-quote-${index}`}
                          className="border-l-2 border-primary/20 pl-3 text-sm break-words text-foreground"
                        >
                          {quote}
                        </blockquote>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">
                      Belum tercantum dalam CV.
                    </p>
                  )}
                </dd>
              </div>

              {mapping?.rationale && (
                <div>
                  <dt className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                    Alasan
                  </dt>
                  <dd className="mt-1 leading-relaxed break-words text-foreground">
                    {mapping.rationale}
                  </dd>
                </div>
              )}

              {requirement.source_quote && (
                <div>
                  <dt className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                    Dari lowongan
                  </dt>
                  <dd className="mt-1 leading-relaxed break-words text-muted-foreground">
                    {requirement.source_quote}
                  </dd>
                </div>
              )}
            </dl>

            <Separator />

            <div className="flex items-center">
              <ActionCell
                action={mapping?.action}
                onSelectStage={onSelectStage}
              />
            </div>
          </article>
        )
      })}
    </div>
  )
}
