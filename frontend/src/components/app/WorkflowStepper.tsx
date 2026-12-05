import { Check, Lock } from "lucide-react"

import type { PanelId } from "@/components/app/AppSidebar"
import { Card, CardContent } from "@/components/ui/card"
import { STAGES, type StageNumber } from "@/lib/stages"
import { cn } from "@/lib/utils"

type WorkflowStepperProps = {
  current: StageNumber
  unlocked: StageNumber
  activePanel: PanelId
  onSelect: (step: StageNumber) => void
}

export function WorkflowStepper({
  current,
  unlocked,
  activePanel,
  onSelect,
}: WorkflowStepperProps) {
  const activeStage =
    STAGES[(activePanel === "privacy" ? current : activePanel) - 1]

  return (
    <Card className="rounded-2xl shadow-sm ring-foreground/5">
      <CardContent>
        <nav aria-label="Langkah analisis">
          <ol className="grid grid-cols-5">
            {STAGES.map((stage, index) => {
              const isCompleted = stage.step < current
              const isCurrent = stage.step === current
              const isLocked = stage.step > unlocked
              const isSelected = activePanel === stage.step
              const hasNext = index < STAGES.length - 1

              return (
                <li
                  key={stage.step}
                  className="relative flex flex-col items-center text-center"
                >
                  {hasNext && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "pointer-events-none absolute top-5 left-1/2 h-0.5 w-full -translate-y-1/2",
                        isCompleted ? "bg-primary" : "bg-primary/20"
                      )}
                    />
                  )}

                  <button
                    type="button"
                    disabled={isLocked}
                    aria-current={isCurrent ? "step" : undefined}
                    onClick={() => onSelect(stage.step)}
                    className="group relative z-10 flex min-w-11 flex-col items-center rounded-xl px-1 pb-1 transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none disabled:pointer-events-none"
                  >
                    <span
                      className={cn(
                        "relative z-10 flex size-10 items-center justify-center rounded-full text-sm font-bold tabular-nums transition-colors",
                        isCompleted && "bg-primary text-primary-foreground",
                        isCurrent &&
                          "bg-primary text-primary-foreground ring-4 ring-highlight/60",
                        !isCompleted &&
                          !isCurrent &&
                          !isLocked &&
                          "border-2 border-primary bg-card text-primary",
                        isLocked &&
                          "border border-border bg-muted text-muted-foreground",
                        isSelected &&
                          !isCurrent &&
                          !isLocked &&
                          "ring-2 ring-primary/30 ring-offset-2"
                      )}
                    >
                      {isCompleted ? (
                        <Check className="size-4" aria-hidden="true" />
                      ) : isLocked ? (
                        <Lock className="size-3.5" aria-hidden="true" />
                      ) : (
                        stage.code
                      )}
                    </span>

                    <span className="sr-only sm:hidden">{stage.shortLabel}</span>
                    <span
                      className={cn(
                        "mt-2 hidden text-xs font-semibold transition-colors sm:block",
                        isLocked
                          ? "text-muted-foreground"
                          : "text-foreground group-hover:text-primary"
                      )}
                    >
                      {stage.shortLabel}
                    </span>
                    {isCompleted && <span className="sr-only">, selesai</span>}
                  </button>
                </li>
              )
            })}
          </ol>

          <p className="mt-3 text-center text-xs font-semibold text-foreground sm:hidden">
            Langkah {activeStage.code}: {activeStage.title}
          </p>
        </nav>
      </CardContent>
    </Card>
  )
}
