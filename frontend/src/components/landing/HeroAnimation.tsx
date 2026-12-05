import { Check, CheckCircle2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"

const DETECTED_SKILLS = [
  { label: "Excel", className: "hero-chip-1" },
  { label: "Laporan Data", className: "hero-chip-2" },
  { label: "Proyek Akademik", className: "hero-chip-3" },
] as const

const LEARNING_STEPS = [
  {
    title: "SQL Dasar",
    subtitle: "SELECT dan filter",
    dotClass: "hero-dot-1",
    alignClass: "items-start text-left",
  },
  {
    title: "Query & JOIN",
    subtitle: "Latihan studi kasus",
    dotClass: "hero-dot-2",
    alignClass: "items-center text-center",
  },
  {
    title: "Portofolio",
    subtitle: "Proyek analisis data",
    dotClass: "hero-dot-3",
    alignClass: "items-end text-right",
  },
] as const

export function HeroAnimation() {
  return (
    <div className="min-w-0">
      <p className="sr-only">
        Contoh ilustrasi alur analisis CV: deteksi keterampilan dari CV, status
        bukti, dan rekomendasi belajar.
      </p>

      <Card
        aria-hidden="true"
        className="relative gap-4 rounded-2xl border border-border bg-card p-4 ring-0 sm:p-5"
      >
        <div className="flex justify-end">
          <Badge variant="secondary" className="text-[11px]">
            Contoh
          </Badge>
        </div>

        <div className="grid gap-4 sm:grid-cols-12 sm:items-start">
          {/* Kartu CV (kiri di desktop, atas di 375 px) */}
          <div className="relative overflow-hidden rounded-xl border border-border bg-workspace p-3.5 sm:col-span-5">
            <div className="hero-scan-line pointer-events-none absolute inset-x-0 z-10 -translate-y-1/2">
              <div className="h-5 bg-linear-to-b from-primary/0 via-primary/30 to-primary/0" />
              <div className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-primary" />
            </div>

            <div className="flex items-center gap-2.5">
              <span className="size-7 shrink-0 rounded-full bg-border" />
              <div className="flex flex-1 flex-col gap-1.5">
                <span className="h-2 w-4/5 rounded-full bg-border" />
                <span className="h-1.5 w-3/5 rounded-full bg-border/80" />
              </div>
            </div>

            <span className="mt-3 block h-1.5 w-12 rounded-full bg-border/75" />

            <p className="mt-2 text-[11px] leading-relaxed text-foreground">
              Mengolah data penjualan harian dengan{" "}
              <mark className="hero-hl-1 rounded-xs bg-transparent px-0.5 font-semibold text-foreground">
                Excel Pivot
              </mark>{" "}
              untuk laporan mingguan.
            </p>

            <div className="mt-2.5 flex flex-col gap-1.5">
              <span className="h-1.5 w-5/6 rounded-full bg-border/75" />
              <span className="h-1.5 w-10 rounded-full bg-border/75" />
            </div>

            <p className="mt-2 text-[11px] leading-relaxed text-foreground">
              <mark className="hero-hl-2 rounded-xs bg-transparent px-0.5 font-semibold text-foreground">
                Proyek Akademik
              </mark>
              : aplikasi data sederhana.
            </p>

            <div className="mt-3 flex flex-col gap-1.5">
              <span className="h-1.5 w-4/5 rounded-full bg-border/75" />
              <span className="h-1.5 w-1/2 rounded-full bg-border/75" />
            </div>
          </div>

          {/* Skill Terdeteksi + Status Bukti (kanan di desktop, tengah di 375 px) */}
          <div className="flex min-w-0 flex-col gap-4 sm:col-span-7">
            <div>
              <p className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">
                SKILL TERDETEKSI
              </p>

              <div className="mt-2 flex flex-wrap gap-1.5">
                {DETECTED_SKILLS.map((skill) => (
                  <span
                    key={skill.label}
                    className={`${skill.className} inline-flex items-center gap-1 rounded-full bg-primary/30 px-2.5 py-1 text-[11px] font-semibold text-foreground`}
                  >
                    <Check className="size-3 shrink-0" />
                    <span>{skill.label}</span>
                  </span>
                ))}

                <span className="hero-chip-4 inline-flex items-center rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                  SQL Query: belum ditemukan
                </span>
              </div>
            </div>

            <div className="hero-status-block flex flex-col gap-2">
              <p className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">
                STATUS BUKTI
              </p>

              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-workspace px-3 py-2">
                  <span className="text-xs font-semibold text-foreground">
                    Excel
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-sm bg-success/10 px-2 py-0.5 text-[11px] font-semibold text-success">
                    <CheckCircle2 className="size-3 shrink-0" />
                    <span>Didukung Bukti</span>
                  </span>
                </div>

                <div className="flex flex-col gap-1 rounded-lg border border-border bg-workspace px-3 py-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-foreground">
                      SQL Query
                    </span>
                    <span className="inline-flex items-center rounded-sm bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                      Belum Ditemukan
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Prioritas belajar utama
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Kartu Gelap Rekomendasi Belajar (bawah, membentang penuh) */}
        <div className="hero-plan-card rounded-xl bg-foreground p-4 text-background">
          <p className="text-[10px] font-semibold tracking-widest text-background/70 uppercase">
            REKOMENDASI BELAJAR
          </p>

          <div className="relative mt-4">
            <div className="absolute top-3 right-3 left-3 h-0.5 bg-background/20">
              <div className="hero-timeline-fill h-full w-full bg-primary" />
            </div>

            <div className="relative grid grid-cols-3 gap-2">
              {LEARNING_STEPS.map((step) => (
                <div
                  key={step.title}
                  className={`flex min-w-0 flex-col ${step.alignClass}`}
                >
                  <div className="relative flex size-6 items-center justify-center rounded-full border border-background/30 bg-foreground">
                    <span
                      className={`${step.dotClass} absolute inset-0 flex items-center justify-center rounded-full bg-primary text-primary-foreground`}
                    >
                      <Check className="size-3.5 stroke-[2.5]" />
                    </span>
                  </div>

                  <p className="mt-2.5 text-[11px] leading-tight font-semibold text-background sm:text-xs">
                    {step.title}
                  </p>
                  <p className="mt-0.5 text-[10px] leading-snug text-background/65">
                    {step.subtitle}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}
