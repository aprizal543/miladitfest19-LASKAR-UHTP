import type { CvFact, CvProfile, CvSuggestion } from "@/api/client"
import { SectionCard } from "@/components/app/SectionCard"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { EVIDENCE_STATUS } from "@/lib/labels"

type CvSuggestionsProps = {
  suggestions: CvSuggestion[]
  profile: CvProfile | undefined
}

export function CvSuggestions({ suggestions, profile }: CvSuggestionsProps) {
  const factById = new Map(
    (profile?.facts ?? []).map((fact) => [fact.fact_id, fact])
  )

  return (
    <SectionCard
      title="Perkuat CV Kamu"
      description="Saran perbaikan berdasarkan informasi CV yang sudah kamu konfirmasi."
      action={
        <Badge
          variant="outline"
          className={EVIDENCE_STATUS.supported.badgeClassName}
        >
          Berbasis fakta CV
        </Badge>
      }
    >
      {suggestions.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Belum ada saran perbaikan CV dari analisis ini.
        </p>
      ) : (
        <div className="space-y-4">
          {suggestions.map((item, index) => {
            const matchedFacts = item.fact_refs
              .map((factId) => factById.get(factId))
              .filter((fact): fact is CvFact => Boolean(fact))

            return (
              <article
                key={`${index}-${item.suggestion}`}
                className="grid grid-cols-1 gap-4 md:grid-cols-2"
              >
                <div className="space-y-2.5 rounded-xl border border-border bg-cream/40 p-4">
                  <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                    Fakta CV saat ini
                  </h3>
                  {matchedFacts.length > 0 ? (
                    <div className="space-y-2">
                      {matchedFacts.map((fact) => (
                        <blockquote
                          key={fact.fact_id}
                          className="border-l-2 border-border pl-3 text-sm leading-relaxed text-foreground italic"
                        >
                          {fact.text}
                        </blockquote>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">
                      Tidak merujuk fakta tertentu.
                    </p>
                  )}
                </div>

                <div className="flex flex-col justify-between gap-3 rounded-xl border border-success/20 bg-success/10 p-4">
                  <div className="space-y-2.5">
                    <h3 className="text-xs font-semibold tracking-wider text-success uppercase">
                      Saran perbaikan
                    </h3>
                    <p className="border-l-2 border-success pl-3 text-sm leading-relaxed font-medium text-foreground">
                      {item.suggestion}
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <Separator className="bg-success/20" />
                    <p className="text-sm leading-relaxed text-foreground">
                      <span className="font-semibold text-success">
                        Alasan:
                      </span>{" "}
                      {item.rationale}
                    </p>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </SectionCard>
  )
}
