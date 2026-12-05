import type { FormEvent } from "react"
import { AlertCircle } from "lucide-react"

import type {
  LearningNeed,
  LearningNeedDecision,
  LearningPreferences,
} from "@/api/client"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { LearningNeeds, type DecisionDraft } from "@/stages/LearningNeeds"
import { PreferenceForm } from "@/stages/PreferenceForm"

type RecommendationDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  learningNeeds: LearningNeed[]
  decisions: Record<string, DecisionDraft>
  preferences: LearningPreferences
  hasExistingRecommendations: boolean
  isPending: boolean
  errorMessage: string | null
  onDecisionChange: (
    learningNeedId: string,
    decision: LearningNeedDecision["decision"]
  ) => void
  onMasteredSkillChange: (learningNeedId: string, skillName: string) => void
  onPreferencesChange: (next: LearningPreferences) => void
  onSubmit: () => void
}

export function RecommendationDialog({
  open,
  onOpenChange,
  learningNeeds,
  decisions,
  preferences,
  hasExistingRecommendations,
  isPending,
  errorMessage,
  onDecisionChange,
  onMasteredSkillChange,
  onPreferencesChange,
  onSubmit,
}: RecommendationDialogProps) {
  const selectedCount = learningNeeds.reduce(
    (count, need) => (decisions[need.learning_need_id] ? count + 1 : count),
    0
  )

  const hasMissingOrAlternative = learningNeeds.some((need) => {
    if (need.alternative_logic !== "or") {
      return false
    }
    const draft = decisions[need.learning_need_id]
    return (
      draft?.decision === "already_mastered" &&
      (!draft.mastered_skill_name ||
        !need.skill_names.includes(draft.mastered_skill_name))
    )
  })

  const canSubmit = selectedCount > 0 && !hasMissingOrAlternative && !isPending

  const submitLabel = isPending
    ? "Mencari kursus..."
    : hasExistingRecommendations
      ? "Perbarui rekomendasi"
      : "Tampilkan rekomendasi"

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (canSubmit) {
      onSubmit()
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!isPending) {
          onOpenChange(nextOpen)
        }
      }}
    >
      <DialogContent className="flex max-h-[90vh] flex-col overflow-hidden sm:max-w-3xl">
        <DialogHeader className="shrink-0">
          <DialogTitle>Kebutuhan dan preferensi belajar</DialogTitle>
          <DialogDescription>
            Pilih keputusan untuk tiap kebutuhan, lalu atur preferensi kursus.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleFormSubmit}
          className="flex min-h-0 flex-1 flex-col gap-4"
        >
          <div className="min-h-0 flex-1 space-y-6 overflow-y-auto pr-1">
            <section className="space-y-3">
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-foreground">
                  Konfirmasi Kebutuhan Belajar
                </h3>
                <p className="text-sm text-muted-foreground">
                  Ini kandidat pengembangan dari analisis, bukan bukti bahwa
                  kamu belum menguasainya. Pilih keputusanmu untuk tiap
                  kebutuhan.
                </p>
              </div>

              <LearningNeeds
                learningNeeds={learningNeeds}
                decisions={decisions}
                disabled={isPending}
                onDecisionChange={onDecisionChange}
                onMasteredSkillChange={onMasteredSkillChange}
              />
            </section>

            <Separator />

            <section className="space-y-3">
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-foreground">
                  Preferensi Belajar
                </h3>
                <p className="text-sm text-muted-foreground">
                  Preferensi yang ditandai wajib akan menyaring kursus; yang
                  lain hanya memengaruhi urutan.
                </p>
              </div>

              <PreferenceForm
                preferences={preferences}
                disabled={isPending}
                onChange={onPreferencesChange}
              />
            </section>
          </div>

          {errorMessage && (
            <Alert variant="destructive" className="shrink-0">
              <AlertCircle aria-hidden="true" />
              <AlertDescription>{errorMessage}</AlertDescription>
            </Alert>
          )}

          <DialogFooter className="shrink-0 sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">
              {selectedCount} dari {learningNeeds.length} kebutuhan sudah
              dipilih.
            </p>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
              <DialogClose asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  className="h-11 rounded-xl px-5 font-semibold"
                  disabled={isPending}
                >
                  Batal
                </Button>
              </DialogClose>
              <Button
                type="submit"
                size="lg"
                className="h-11 rounded-xl px-5 font-semibold"
                disabled={!canSubmit}
              >
                {submitLabel}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
