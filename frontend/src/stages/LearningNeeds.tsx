import { useId } from "react"

import type { LearningNeed, LearningNeedDecision } from "@/api/client"
import { StatusBadge } from "@/components/app/StatusBadge"
import { Badge } from "@/components/ui/badge"
import {
  Field,
  FieldDescription,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

export type DecisionDraft = {
  decision: LearningNeedDecision["decision"]
  mastered_skill_name: string | null
}

const DECISION_OPTIONS: ReadonlyArray<{
  value: LearningNeedDecision["decision"]
  label: string
}> = [
  { value: "already_mastered", label: "Sudah menguasai" },
  { value: "willing_to_learn", label: "Mau mempelajari" },
  { value: "needs_clarification", label: "Perlu penjelasan" },
  { value: "not_selected", label: "Tidak sekarang" },
]

function isDecision(value: string): value is LearningNeedDecision["decision"] {
  return DECISION_OPTIONS.some((option) => option.value === value)
}

type LearningNeedsProps = {
  learningNeeds: LearningNeed[]
  decisions: Record<string, DecisionDraft>
  disabled?: boolean
  onDecisionChange: (
    learningNeedId: string,
    decision: LearningNeedDecision["decision"]
  ) => void
  onMasteredSkillChange: (learningNeedId: string, skillName: string) => void
}

export function LearningNeeds({
  learningNeeds,
  decisions,
  disabled = false,
  onDecisionChange,
  onMasteredSkillChange,
}: LearningNeedsProps) {
  const idPrefix = useId()

  return (
    <div className="space-y-4">
      {learningNeeds.map((need) => {
        const draft = decisions[need.learning_need_id]
        const selectedDecision = draft?.decision ?? ""
        const isOrGroup = need.alternative_logic === "or"
        const validAlternatives = need.skill_names.filter(
          (skill) => skill.trim() !== ""
        )
        const selectId = `${idPrefix}-${need.learning_need_id}-alt`

        return (
          <div
            key={need.learning_need_id}
            className="rounded-xl border border-border bg-cream/40 p-4"
          >
            <FieldSet className="gap-3">
              <FieldLegend className="mb-1 w-full">
                <span className="flex flex-wrap items-center gap-2 text-sm font-semibold text-foreground">
                  <span>{need.skill_names.join(" atau ")}</span>
                  {isOrGroup && (
                    <Badge variant="outline">Salah satu cukup</Badge>
                  )}
                  <StatusBadge status={need.evidence_status} />
                </span>
              </FieldLegend>

              <FieldDescription>{need.reason}</FieldDescription>

              <RadioGroup
                value={selectedDecision}
                disabled={disabled}
                onValueChange={(value) => {
                  if (isDecision(value)) {
                    onDecisionChange(need.learning_need_id, value)
                  }
                }}
                className="grid grid-cols-1 gap-2 sm:grid-cols-2"
              >
                {DECISION_OPTIONS.map((option) => {
                  const optionId = `${idPrefix}-${need.learning_need_id}-${option.value}`
                  const isSelected = selectedDecision === option.value

                  return (
                    <label
                      key={option.value}
                      htmlFor={optionId}
                      className={cn(
                        "flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border border-border bg-card px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted/50 has-[:focus-visible]:border-ring has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50",
                        isSelected &&
                          "border-primary bg-secondary text-secondary-foreground hover:bg-secondary",
                        disabled && "cursor-not-allowed opacity-60"
                      )}
                    >
                      <RadioGroupItem
                        id={optionId}
                        value={option.value}
                        disabled={disabled}
                      />
                      <span>{option.label}</span>
                    </label>
                  )
                })}
              </RadioGroup>

              {selectedDecision === "already_mastered" && (
                <div className="space-y-3 pt-1">
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Tambahkan buktinya di CV. Lihat saran di bagian Perkuat CV
                    pada tahap Analisis.
                  </p>

                  {isOrGroup && (
                    <Field>
                      <FieldLabel htmlFor={selectId}>
                        Alternatif yang kamu kuasai
                      </FieldLabel>
                      <Select
                        value={draft?.mastered_skill_name ?? ""}
                        disabled={disabled}
                        onValueChange={(value) => {
                          if (value !== "") {
                            onMasteredSkillChange(need.learning_need_id, value)
                          }
                        }}
                      >
                        <SelectTrigger
                          id={selectId}
                          className="h-10 w-full rounded-lg bg-card"
                        >
                          <SelectValue placeholder="Pilih salah satu alternatif" />
                        </SelectTrigger>
                        <SelectContent>
                          {validAlternatives.map((skill) => (
                            <SelectItem key={skill} value={skill}>
                              {skill}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>
                  )}
                </div>
              )}

              {selectedDecision === "needs_clarification" && (
                <p className="pt-1 text-xs leading-relaxed text-muted-foreground">
                  Periksa lagi persyaratan ini di lowongan atau tanyakan ke
                  perekrut. Kebutuhan ini tidak dicarikan kursus.
                </p>
              )}

              {selectedDecision === "not_selected" && (
                <p className="pt-1 text-xs leading-relaxed text-muted-foreground">
                  Tidak dicarikan kursus.
                </p>
              )}
            </FieldSet>
          </div>
        )
      })}
    </div>
  )
}
