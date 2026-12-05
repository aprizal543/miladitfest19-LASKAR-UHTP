import { ArrowRight } from "lucide-react"

import type { DevelopmentPriority, Requirement } from "@/api/client"
import { SectionCard } from "@/components/app/SectionCard"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { ACTION_LABEL } from "@/lib/labels"

type PriorityColumnsProps = {
  priorities: DevelopmentPriority[]
  requirements: Requirement[]
  onSelectStage: (stage: 2 | 3 | 5) => void
}

export function PriorityColumns({
  priorities,
  requirements,
  onSelectStage,
}: PriorityColumnsProps) {
  const requirementTextById = new Map(
    requirements.map((requirement) => [
      requirement.requirement_id,
      requirement.text,
    ])
  )

  return (
    <SectionCard
      title="Prioritas Pengembangan"
      description="Langkah yang disarankan dari hasil analisis."
    >
      {priorities.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Belum ada prioritas pengembangan dari analisis ini.
        </p>
      ) : (
        <ol className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {priorities.map((priority, index) => {
            const relatedTexts = priority.related_requirement_ids
              .map((id) => requirementTextById.get(id))
              .filter((text): text is string => Boolean(text))

            return (
              <li
                key={`${priority.skill_label}-${index}`}
                className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-cream/40 p-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div
                        className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground tabular-nums"
                        aria-hidden="true"
                      >
                        {index + 1}
                      </div>
                      <h3 className="min-w-0 text-base font-semibold break-words text-foreground">
                        {priority.skill_label}
                      </h3>
                    </div>
                    <Badge
                      variant="outline"
                      className="text-[11px] font-bold tracking-wide uppercase"
                    >
                      {ACTION_LABEL[priority.action]}
                    </Badge>
                  </div>

                  <p className="text-sm leading-relaxed text-foreground">
                    {priority.rationale}
                  </p>

                  {relatedTexts.length > 0 && (
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      <span className="font-medium text-foreground">
                        Terkait:
                      </span>{" "}
                      {relatedTexts.join(", ")}
                    </p>
                  )}
                </div>

                {priority.action !== "maintain" && (
                  <div className="space-y-3">
                    <Separator />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-11 rounded-xl px-2.5 md:h-7"
                      onClick={() =>
                        onSelectStage(priority.action === "improve_cv" ? 2 : 5)
                      }
                    >
                      {priority.action === "improve_cv"
                        ? "Perbaiki di CV"
                        : "Atur rencana belajar"}
                      <ArrowRight className="size-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                )}
              </li>
            )
          })}
        </ol>
      )}
    </SectionCard>
  )
}
