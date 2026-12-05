import { ArrowRight, Eye, FileText, Target } from "lucide-react"

import type {
  AnalysisRequest,
  CvProfile,
  Importance,
  Requirement,
} from "@/api/client"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { EVIDENCE_STATUS, IMPORTANCE_LABEL } from "@/lib/labels"

const IMPORTANCE_ORDER: Importance[] = ["required", "preferred", "unspecified"]
const MAX_VISIBLE_SKILLS = 3

type OverviewCardsProps = {
  profile: CvProfile | undefined
  target: AnalysisRequest | null
  cvFileName: string | null
  requirements: Requirement[]
  onSelectStage: (stage: 2 | 3 | 5) => void
}

export function OverviewCards({
  profile,
  target,
  cvFileName,
  requirements,
  onSelectStage,
}: OverviewCardsProps) {
  const importanceCounts: Record<Importance, number> = {
    required: 0,
    preferred: 0,
    unspecified: 0,
  }
  for (const requirement of requirements) {
    importanceCounts[requirement.importance] += 1
  }

  const importanceParts = IMPORTANCE_ORDER.filter(
    (importance) => importanceCounts[importance] > 0
  ).map(
    (importance) =>
      `${importanceCounts[importance]} ${IMPORTANCE_LABEL[importance].toLowerCase()}`
  )

  const requirementSummary =
    importanceParts.length > 0
      ? `${requirements.length} persyaratan dari lowongan: ${importanceParts.join(", ")}`
      : `${requirements.length} persyaratan dari lowongan`

  const educationFact = profile?.facts.find(
    (fact) => fact.category === "education"
  )
  const skillFacts =
    profile?.facts.filter((fact) => fact.category === "skill") ?? []
  const visibleSkills = skillFacts.slice(0, MAX_VISIBLE_SKILLS)
  const extraSkillCount = Math.max(0, skillFacts.length - MAX_VISIBLE_SKILLS)
  const displayTargetTitle =
    target?.target_title.trim() || "Posisi yang dilamar"

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      <Card className="flex flex-col justify-between rounded-2xl shadow-sm ring-foreground/5">
        <CardContent className="flex flex-1 flex-col justify-between gap-4 pt-1">
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                <Target className="size-5" aria-hidden="true" />
              </div>
              <div className="min-w-0 space-y-1">
                <h2 className="text-lg font-semibold tracking-tight text-foreground">
                  {displayTargetTitle}
                </h2>
                <p className="text-sm text-muted-foreground">
                  Diambil dari persyaratan lowongan yang kamu tempel.
                </p>
              </div>
            </div>
            <p className="rounded-xl border border-border bg-cream/40 px-3.5 py-2.5 text-sm text-foreground">
              {requirementSummary}
            </p>
          </div>

          <div className="space-y-3">
            <Separator />
            <div className="flex flex-wrap gap-2">
              {target?.job_description && (
                <Dialog>
                  <DialogTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      className="h-11 rounded-xl px-3 md:h-8"
                    >
                      <Eye className="size-4" aria-hidden="true" />
                      Lihat persyaratan lowongan
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="flex max-h-[90dvh] flex-col overflow-hidden sm:max-w-2xl">
                    <DialogHeader className="shrink-0">
                      <DialogTitle>Persyaratan lowongan</DialogTitle>
                      <DialogDescription>
                        {displayTargetTitle}, sesuai yang kamu tempel di
                        tahap Tentukan Target Karier.
                      </DialogDescription>
                    </DialogHeader>
                    <p className="min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-xl border border-border bg-cream/40 p-4 text-sm leading-relaxed break-words whitespace-pre-wrap text-foreground">
                      {target.job_description}
                    </p>
                  </DialogContent>
                </Dialog>
              )}
              <Button
                type="button"
                variant="ghost"
                className="h-11 rounded-xl px-3 md:h-8"
                onClick={() => onSelectStage(3)}
              >
                Ubah target
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="flex flex-col justify-between rounded-2xl shadow-sm ring-foreground/5">
        <CardContent className="flex flex-1 flex-col justify-between gap-4 pt-1">
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                <FileText className="size-5" aria-hidden="true" />
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-semibold tracking-tight text-foreground">
                    Profil CV
                  </h2>
                  {profile && (
                    <Badge
                      variant="outline"
                      className={EVIDENCE_STATUS.supported.badgeClassName}
                    >
                      Sudah diperiksa
                    </Badge>
                  )}
                </div>
                {cvFileName && (
                  <p
                    className="truncate text-sm font-medium text-foreground"
                    title={cvFileName}
                  >
                    {cvFileName}
                  </p>
                )}
                {educationFact && (
                  <p className="text-sm break-words text-muted-foreground">
                    {educationFact.text}
                  </p>
                )}
              </div>
            </div>

            {profile && (
              <div className="space-y-2.5">
                {skillFacts.length > 0 && (
                  <div className="space-y-1.5">
                    <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                      Keterampilan teridentifikasi
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {visibleSkills.map((skill) => (
                        <Badge
                          key={skill.fact_id}
                          variant="outline"
                          className="max-w-full"
                          title={skill.text}
                        >
                          <span className="min-w-0 truncate">{skill.text}</span>
                        </Badge>
                      ))}
                      {extraSkillCount > 0 && (
                        <Badge
                          variant="outline"
                          className="text-muted-foreground"
                        >
                          +{extraSkillCount} lainnya
                        </Badge>
                      )}
                    </div>
                  </div>
                )}
                <p className="text-xs text-muted-foreground">
                  {profile.facts.length} poin dari CV kamu
                </p>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <Separator />
            <Button
              type="button"
              variant="ghost"
              className="h-11 rounded-xl px-3 md:h-8"
              onClick={() => onSelectStage(2)}
            >
              Koreksi informasi
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
