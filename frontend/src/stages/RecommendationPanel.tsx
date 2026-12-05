import { useState } from "react"
import { useMutation } from "@tanstack/react-query"
import { SlidersHorizontal } from "lucide-react"

import type {
  AnalysisResult,
  LearningNeedDecision,
  LearningPreferences,
  RecommendationRequest,
  RecommendationResponse,
} from "@/api/client"
import { SectionCard } from "@/components/app/SectionCard"
import { Button } from "@/components/ui/button"
import { CourseResults } from "@/stages/CourseResults"
import type { DecisionDraft } from "@/stages/LearningNeeds"
import { RecommendationDialog } from "@/stages/RecommendationDialog"

const INITIAL_PREFERENCES: LearningPreferences = {
  max_budget: null,
  currency: "IDR",
  language: null,
  language_mandatory: false,
  max_duration_minutes: null,
  duration_mandatory: false,
  difficulty: null,
  difficulty_mandatory: false,
}

function buildInitialDecisions(
  analysis: AnalysisResult,
  recommendations: RecommendationResponse | undefined
): Record<string, DecisionDraft> {
  const confirmationById = new Map(
    (recommendations?.learning_need_confirmations ?? []).map((item) => [
      item.learning_need_id,
      item.confirmation_state,
    ])
  )

  const initial: Record<string, DecisionDraft> = {}

  for (const need of analysis.learning_needs) {
    const state =
      confirmationById.get(need.learning_need_id) ?? need.confirmation_state
    if (state !== "pending") {
      initial[need.learning_need_id] = {
        decision: state,
        mastered_skill_name: null,
      }
    }
  }

  return initial
}

type RecommendationPanelProps = {
  analysis: AnalysisResult
  recommendations: RecommendationResponse | undefined
  onSubmit: (body: RecommendationRequest) => Promise<void>
}

export function RecommendationPanel({
  analysis,
  recommendations,
  onSubmit,
}: RecommendationPanelProps) {
  const activeRecommendations =
    recommendations &&
    recommendations.analysis_revision === analysis.analysis_revision
      ? recommendations
      : undefined

  const [dialogOpen, setDialogOpen] = useState(false)
  const [preferences, setPreferences] =
    useState<LearningPreferences>(INITIAL_PREFERENCES)
  // Dipasang ulang lewat key analysis_revision di pemanggil, jadi nilai awal cukup dihitung sekali.
  const [decisions, setDecisions] = useState(() =>
    buildInitialDecisions(analysis, activeRecommendations)
  )

  const mutation = useMutation({
    mutationFn: onSubmit,
  })

  const hasLearningNeeds = analysis.learning_needs.length > 0

  function handleOpenDialog() {
    mutation.reset()
    setDialogOpen(true)
  }

  function handleDecisionChange(
    learningNeedId: string,
    decision: LearningNeedDecision["decision"]
  ) {
    setDecisions((prev) => ({
      ...prev,
      [learningNeedId]: {
        decision,
        mastered_skill_name:
          decision === "already_mastered"
            ? (prev[learningNeedId]?.mastered_skill_name ?? null)
            : null,
      },
    }))
  }

  function handleMasteredSkillChange(
    learningNeedId: string,
    skillName: string
  ) {
    setDecisions((prev) => {
      const current = prev[learningNeedId]
      if (!current) return prev
      return {
        ...prev,
        [learningNeedId]: { ...current, mastered_skill_name: skillName },
      }
    })
  }

  async function handleSubmit() {
    const learningNeedDecisions: LearningNeedDecision[] = []

    for (const need of analysis.learning_needs) {
      const entry = decisions[need.learning_need_id]
      if (!entry) {
        continue
      }

      const isOrMastered =
        need.alternative_logic === "or" && entry.decision === "already_mastered"

      learningNeedDecisions.push({
        learning_need_id: need.learning_need_id,
        decision: entry.decision,
        mastered_skill_name: isOrMastered ? entry.mastered_skill_name : null,
      })
    }

    const body: RecommendationRequest = {
      analysis_revision: analysis.analysis_revision,
      learning_need_decisions: learningNeedDecisions,
      preferences,
    }

    try {
      await mutation.mutateAsync(body)
      setDialogOpen(false)
    } catch {
      // Error tetap ditampilkan di dalam dialog melalui mutation.error agar isian tidak hilang.
    }
  }

  const errorMessage = mutation.error
    ? mutation.error.message || "Gagal memuat rekomendasi kursus. Coba lagi."
    : null

  return (
    <>
      <SectionCard
        eyebrow="Langkah 05"
        title="Rekomendasi Pembelajaran Untukmu"
        description="Kursus dari katalog FixKarier yang cocok dengan kebutuhan yang kamu pilih."
        action={
          hasLearningNeeds ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-xl"
              onClick={handleOpenDialog}
            >
              <SlidersHorizontal aria-hidden="true" />
              <span>Ubah preferensi belajar</span>
            </Button>
          ) : undefined
        }
      >
        <CourseResults
          hasLearningNeeds={hasLearningNeeds}
          recommendations={activeRecommendations}
          onOpenPreferences={handleOpenDialog}
        />
      </SectionCard>

      {hasLearningNeeds && (
        <RecommendationDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          learningNeeds={analysis.learning_needs}
          decisions={decisions}
          preferences={preferences}
          hasExistingRecommendations={Boolean(activeRecommendations)}
          isPending={mutation.isPending}
          errorMessage={errorMessage}
          onDecisionChange={handleDecisionChange}
          onMasteredSkillChange={handleMasteredSkillChange}
          onPreferencesChange={setPreferences}
          onSubmit={handleSubmit}
        />
      )}
    </>
  )
}
