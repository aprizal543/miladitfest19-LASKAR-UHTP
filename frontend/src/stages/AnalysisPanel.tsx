import { ArrowRight, FileSearch, LoaderCircle } from "lucide-react"

import type {
  AnalysisRequest,
  AnalysisResult,
  CvProfile,
  SessionState,
} from "@/api/client"
import { SectionCard } from "@/components/app/SectionCard"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
} from "@/components/ui/empty"
import { CvSuggestions } from "@/stages/CvSuggestions"
import { EvidenceSummary } from "@/stages/EvidenceSummary"
import { OverviewCards } from "@/stages/OverviewCards"
import { PriorityColumns } from "@/stages/PriorityColumns"
import { SkillGapTable } from "@/stages/SkillGapTable"

export type AnalysisPanelProps = {
  state: SessionState
  analysis: AnalysisResult | undefined
  profile: CvProfile | undefined
  target: AnalysisRequest | null
  cvFileName: string | null
  onSelectStage: (stage: 2 | 3 | 5) => void
}

export function AnalysisPanel({
  state,
  analysis,
  profile,
  target,
  cvFileName,
  onSelectStage,
}: AnalysisPanelProps) {
  if (state === "analysis_processing" || !analysis) {
    return (
      <SectionCard eyebrow="Langkah 04" title="Analisis Keterampilan">
        <div
          role="status"
          className="flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-cream/40 px-6 py-12 text-center"
        >
          <LoaderCircle
            className="size-8 text-primary motion-safe:animate-spin"
            aria-hidden="true"
          />
          <p className="max-w-md text-sm leading-relaxed text-foreground">
            Sedang membandingkan CV dengan persyaratan lowongan. Halaman ini
            diperbarui otomatis.
          </p>
        </div>
      </SectionCard>
    )
  }

  if (analysis.requirements.length === 0) {
    return (
      <SectionCard eyebrow="Langkah 04" title="Analisis Keterampilan">
        <Empty className="rounded-xl border border-border bg-cream/40">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FileSearch className="size-4" aria-hidden="true" />
            </EmptyMedia>
            <EmptyDescription>
              Tidak ada persyaratan yang bisa dipetakan dari lowongan ini.
              Periksa kembali persyaratan lowongan yang kamu tempel.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              type="button"
              variant="outline"
              className="h-11 rounded-xl md:h-8"
              onClick={() => onSelectStage(3)}
            >
              Ubah target
            </Button>
          </EmptyContent>
        </Empty>
      </SectionCard>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <OverviewCards
        profile={profile}
        target={target}
        cvFileName={cvFileName}
        requirements={analysis.requirements}
        onSelectStage={onSelectStage}
      />

      <EvidenceSummary
        requirementsCount={analysis.requirements.length}
        evidenceMappings={analysis.evidence_mappings}
        limitations={analysis.limitations}
      />

      <SkillGapTable
        requirements={analysis.requirements}
        evidenceMappings={analysis.evidence_mappings}
        onSelectStage={onSelectStage}
      />

      <PriorityColumns
        priorities={analysis.development_priorities}
        requirements={analysis.requirements}
        onSelectStage={onSelectStage}
      />

      <CvSuggestions suggestions={analysis.cv_suggestions} profile={profile} />

      <div className="flex justify-end">
        <Button
          type="button"
          size="lg"
          className="h-11 w-full rounded-xl px-5 font-semibold md:w-auto"
          onClick={() => onSelectStage(5)}
        >
          Lanjut ke Rekomendasi
          <ArrowRight className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  )
}
