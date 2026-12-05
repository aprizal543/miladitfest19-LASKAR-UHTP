import { Briefcase, FileText, GraduationCap, UserRound } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

const PROGRESS_SEGMENTS = [
  "guide-seg-1",
  "guide-seg-2",
  "guide-seg-3",
  "guide-seg-4",
] as const

const STEP_LABELS = [
  { label: "1/5", className: "guide-step-1" },
  { label: "2/5", className: "guide-step-2" },
  { label: "3/5", className: "guide-step-3" },
  { label: "4/5", className: "guide-step-4" },
] as const

const CV_ICONS = [
  { id: "file", Icon: FileText },
  { id: "briefcase", Icon: Briefcase },
  { id: "graduation", Icon: GraduationCap },
] as const

const STATUS_ROWS = [
  {
    id: "row-1",
    dotClassName: "guide-dot-1 bg-success",
    lineClassName: "guide-line-1 w-11/12 bg-border",
    hasHighlightPart: false,
  },
  {
    id: "row-2",
    dotClassName: "guide-dot-2 bg-muted-foreground/40",
    lineClassName: "guide-line-2 w-3/5 bg-border",
    hasHighlightPart: false,
  },
  {
    id: "row-3",
    dotClassName: "guide-dot-3 bg-highlight",
    lineClassName: "guide-line-3 w-full bg-border",
    hasHighlightPart: true,
  },
  {
    id: "row-4",
    dotClassName: "guide-dot-4 bg-muted-foreground/30",
    lineClassName: "guide-line-4 w-3/4 bg-border",
    hasHighlightPart: false,
  },
  {
    id: "row-5",
    dotClassName: "guide-dot-5 bg-muted-foreground/30",
    lineClassName: "guide-line-5 w-4/5 bg-border",
    hasHighlightPart: false,
  },
] as const

export function GuidancePreview() {
  return (
    <div className="reveal reveal-late rounded-3xl bg-card p-5 shadow-xl shadow-foreground/10 transition duration-300 hover:-translate-y-1 hover:shadow-2xl motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-6">
      <p className="sr-only">
        Contoh tampilan: CV dibaca, status bukti tiap kebutuhan, dan langkah
        analisis 4 dari 5.
      </p>

      <div aria-hidden="true">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground">
              Target karier
            </p>
            <p className="mt-0.5 text-base font-bold text-foreground sm:text-lg">
              Analis Data Junior
            </p>
          </div>

          <div className="flex items-start gap-2.5">
            <Badge variant="secondary" className="mt-0.5 border-primary/25 text-[11px]">
              Contoh
            </Badge>
            <div className="text-right">
              <p className="text-[11px] font-medium text-muted-foreground">
                Langkah
              </p>
              <p className="mt-0.5 inline-grid text-2xl leading-none font-bold tracking-tight text-primary tabular-nums sm:text-3xl">
                {STEP_LABELS.map((step) => (
                  <span
                    key={step.label}
                    className={cn(step.className, "col-start-1 row-start-1")}
                  >
                    {step.label}
                  </span>
                ))}
              </p>
            </div>
          </div>
        </div>

        {/* Bar lima segmen langkah analisis (bukan skor) */}
        <div className="mt-4 grid grid-cols-5 gap-1.5">
          {PROGRESS_SEGMENTS.map((segmentClass) => (
            <div
              key={segmentClass}
              className="h-2 overflow-hidden rounded-full bg-muted ring-1 ring-border ring-inset"
            >
              <div
                className={cn(
                  segmentClass,
                  "h-full w-full rounded-full bg-primary"
                )}
              />
            </div>
          ))}
          <div className="h-2 rounded-full bg-muted ring-1 ring-border ring-inset" />
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-12 sm:items-stretch">
          {/* Kartu abu muda pratinjau CV */}
          <div className="relative overflow-hidden rounded-2xl border border-border/60 bg-muted p-4 shadow-md shadow-foreground/5 sm:col-span-6">
            <div className="guide-scan-line pointer-events-none absolute inset-x-0 z-10 -translate-y-1/2">
              <div className="h-5 bg-linear-to-b from-primary/0 via-primary/25 to-primary/0" />
              <div className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-primary" />
            </div>

            <div className="flex items-center gap-3">
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                <UserRound className="size-4" />
              </span>
              <div className="flex flex-1 flex-col gap-1.5">
                <span className="h-2 w-4/5 rounded-full bg-border" />
                <span className="h-1.5 w-3/5 rounded-full bg-border/80" />
              </div>
            </div>

            <div className="mt-3.5 space-y-2">
              <span className="block h-2 w-full rounded-full bg-border/80" />
              <span className="block h-2 w-11/12 rounded-full bg-border/80" />
              <span className="block h-2 w-4/5 rounded-full bg-border/80" />
            </div>

            <div className="my-3.5 border-t border-border/70" />

            <p className="text-xs font-semibold text-foreground">
              CV sedang dibaca
            </p>

            <div className="mt-2.5 flex items-center gap-2.5">
              <div className="flex -space-x-2">
                {CV_ICONS.map(({ id, Icon }) => (
                  <span
                    key={id}
                    className="inline-flex size-7 items-center justify-center rounded-full border-2 border-card bg-secondary text-primary shadow-sm"
                  >
                    <Icon className="size-3.5" />
                  </span>
                ))}
              </div>
              <span className="h-2 w-10 rounded-full bg-border" />
            </div>

            <span className="mt-3 block h-1.5 w-3/4 rounded-full bg-border/75" />
          </div>

          {/* Daftar status bukti */}
          <div className="flex flex-col justify-start py-1 sm:col-span-6">
            <p className="text-xs font-medium text-muted-foreground">
              Status bukti
            </p>

            <div className="mt-3.5 space-y-3.5">
              {STATUS_ROWS.map((row) => (
                <div key={row.id} className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      "size-2.5 shrink-0 rounded-full",
                      row.dotClassName
                    )}
                  />
                  <div className="flex-1">
                    <div
                      className={cn(
                        "h-2 overflow-hidden rounded-full",
                        row.lineClassName
                      )}
                    >
                      {row.hasHighlightPart && (
                        <span className="block h-full w-1/2 rounded-full bg-highlight" />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
