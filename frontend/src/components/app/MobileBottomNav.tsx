import { Check, Lock } from "lucide-react"

import type { PanelId } from "@/components/app/AppSidebar"
import { STAGES, type StageNumber } from "@/lib/stages"
import { cn } from "@/lib/utils"

type MobileBottomNavProps = {
  current: StageNumber
  unlocked: StageNumber
  activePanel: PanelId
  onSelect: (step: StageNumber) => void
}

// Navigasi tahap di HP: kapsul putih melayang, tahap aktif melebar dengan label.
export function MobileBottomNav({
  current,
  unlocked,
  activePanel,
  onSelect,
}: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Langkah analisis"
      className="fixed inset-x-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-30 md:hidden"
    >
      <ol className="mx-auto flex max-w-md items-center justify-between gap-1 rounded-full bg-card p-2 shadow-lg ring-1 ring-foreground/5">
        {STAGES.map((stage) => {
          const isActive = activePanel === stage.step
          const isLocked = stage.step > unlocked
          const isCompleted = stage.step < current && !isActive && !isLocked
          const Icon = isLocked ? Lock : isCompleted ? Check : stage.icon

          return (
            <li key={stage.step}>
              <button
                type="button"
                disabled={isLocked}
                aria-label={`Langkah ${stage.code}: ${stage.title}${stage.step < current ? ", selesai" : ""}`}
                aria-current={isActive ? "page" : undefined}
                onClick={() => onSelect(stage.step)}
                className={cn(
                  "flex h-11 items-center gap-2 rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-40",
                  isActive
                    ? "bg-secondary px-4 text-primary"
                    : "w-11 justify-center text-muted-foreground hover:text-primary",
                  !isActive && !isLocked && "hover:bg-secondary/60"
                )}
              >
                <Icon
                  className={cn(
                    "size-5 shrink-0",
                    isCompleted && "text-primary"
                  )}
                  aria-hidden="true"
                />
                {isActive && (
                  <span className="text-xs font-semibold whitespace-nowrap">
                    {stage.shortLabel}
                  </span>
                )}
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
