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
  return (
    <Card size="sm">
      <CardContent>
        <nav aria-label="Langkah analisis">
          <ol className="hidden items-center gap-3 lg:flex">
            {STAGES.map((stage, index) => {
              const isCompleted = stage.step < current
              const isCurrent = stage.step === current
              const isLocked = stage.step > unlocked
              const isSelected = activePanel === stage.step
              const hasNext = index < STAGES.length - 1

              return (
                <li
                  key={stage.step}
                  className={cn(
                    "flex items-center gap-3",
                    hasNext ? "flex-1" : "shrink-0"
                  )}
                >
                  {isCurrent ? (
                    <button
                      type="button"
                      aria-current="step"
                      onClick={() => onSelect(stage.step)}
                      className="inline-flex shrink-0 items-center gap-2 rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/85 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
                    >
                      <span
                        className="size-1.5 rounded-full bg-primary-foreground motion-safe:animate-pulse"
                        aria-hidden="true"
                      />
                      <span>
                        {stage.code} {stage.shortLabel}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={isLocked}
                      onClick={() => onSelect(stage.step)}
                      className={cn(
                        "group flex shrink-0 items-center gap-2.5 rounded-lg px-2 py-1 text-left transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none disabled:pointer-events-none",
                        !isLocked && "hover:bg-secondary",
                        isSelected && !isLocked && "bg-secondary"
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "flex size-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold tabular-nums",
                          isCompleted &&
                            "border-success/30 bg-success/10 text-success",
                          !isCompleted &&
                            !isLocked &&
                            "border-border bg-background text-foreground",
                          isLocked &&
                            "border-border bg-muted text-muted-foreground"
                        )}
                      >
                        {isCompleted ? (
                          <Check className="size-3.5" />
                        ) : isLocked ? (
                          <Lock className="size-3" />
                        ) : (
                          stage.code
                        )}
                      </span>
                      <span className="flex flex-col leading-tight">
                        <span className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
                          LANGKAH {stage.code}
                        </span>
                        <span
                          className={cn(
                            "text-xs font-semibold",
                            isLocked
                              ? "text-muted-foreground"
                              : "text-foreground"
                          )}
                        >
                          {stage.shortLabel}
                          {isCompleted && (
                            <span className="sr-only">, selesai</span>
                          )}
                        </span>
                      </span>
                    </button>
                  )}

                  {hasNext && (
                    <div
                      aria-hidden="true"
                      className="h-px min-w-6 flex-1 bg-border"
                    />
                  )}
                </li>
              )
            })}
          </ol>

          <ol className="flex items-center gap-2 overflow-x-auto pb-1 lg:hidden">
            {STAGES.map((stage) => {
              const isCompleted = stage.step < current
              const isCurrent = stage.step === current
              const isLocked = stage.step > unlocked
              const isSelected = activePanel === stage.step

              return (
                <li key={stage.step} className="shrink-0">
                  <button
                    type="button"
                    disabled={isLocked}
                    aria-current={isCurrent ? "step" : undefined}
                    onClick={() => onSelect(stage.step)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none disabled:pointer-events-none",
                      isCurrent &&
                        "border-transparent bg-primary text-primary-foreground",
                      isCompleted &&
                        "border-success/30 bg-success/10 text-success",
                      !isCurrent &&
                        !isCompleted &&
                        !isLocked &&
                        "border-border bg-background text-foreground",
                      isLocked &&
                        "border-border bg-muted text-muted-foreground opacity-70",
                      isSelected &&
                        !isCurrent &&
                        !isLocked &&
                        "ring-1 ring-ring/50"
                    )}
                  >
                    <span>
                      {stage.code} {stage.shortLabel}
                    </span>
                    {isCompleted && (
                      <>
                        <Check className="size-3.5" aria-hidden="true" />
                        <span className="sr-only">, selesai</span>
                      </>
                    )}
                    {isLocked && (
                      <Lock className="size-3" aria-hidden="true" />
                    )}
                  </button>
                </li>
              )
            })}
          </ol>
        </nav>
      </CardContent>
    </Card>
  )
}
