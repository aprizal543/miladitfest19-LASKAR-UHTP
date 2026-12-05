import {
  BarChart3,
  Database,
  PieChart,
  Presentation,
} from "lucide-react"

import { DecorShape } from "@/components/landing/DecorShape"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

const EXAMPLE_COURSES = [
  {
    title: "Dasar SQL untuk Analisis Data",
    provider: "Penyedia Contoh A",
    level: "Pemula",
    skill: "SQL",
    surfaceClassName: "bg-secondary",
    icon: Database,
  },
  {
    title: "Visualisasi Data dengan Power BI",
    provider: "Penyedia Contoh B",
    level: "Pemula",
    skill: "Power BI",
    surfaceClassName: "bg-highlight/30",
    icon: BarChart3,
  },
  {
    title: "Pengantar Dashboard Tableau",
    provider: "Penyedia Contoh C",
    level: "Menengah",
    skill: "Tableau",
    surfaceClassName: "bg-teal/15",
    icon: PieChart,
  },
  {
    title: "Menyampaikan Hasil Analisis",
    provider: "Penyedia Contoh D",
    level: "Pemula",
    skill: "Komunikasi data",
    surfaceClassName: "bg-cream",
    icon: Presentation,
  },
] as const

export function CourseShowcaseSection() {
  return (
    <section
      id="rekomendasi"
      className="relative scroll-mt-20 overflow-hidden bg-background py-14 sm:py-20"
    >
      <DecorShape className="top-12 -left-10 size-40 rotate-12 bg-teal/15 sm:size-52" />
      <DecorShape className="top-1/3 -right-8 h-44 w-32 -rotate-12 bg-highlight/35 [animation-delay:-3s]" />
      <DecorShape className="bottom-6 left-[38%] size-20 rotate-45 bg-sage/50 [animation-delay:-6s]" />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="reveal mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Rekomendasi Kursus Sesuai Kebutuhan Belajarmu
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Kursus dipilih dari kebutuhan belajar yang kamu konfirmasi setelah
            analisis CV, bukan dari daftar populer.
          </p>
        </div>

        <ul className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {EXAMPLE_COURSES.map((course, index) => {
            const Icon = course.icon

            return (
              <li
                key={course.title}
                className={cn(
                  "group reveal flex flex-col rounded-2xl border border-border/60 bg-card p-3.5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0",
                  index > 0 && "reveal-late"
                )}
              >
                <div
                  className={cn(
                    "relative flex h-36 items-center justify-center rounded-xl",
                    course.surfaceClassName
                  )}
                >
                  <Badge className="absolute top-2.5 left-2.5 rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold text-primary-foreground">
                    Contoh
                  </Badge>
                  <Icon
                    className="size-12 text-primary/80 transition-transform duration-300 group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                </div>

                <div className="flex flex-1 flex-col px-1 pt-3.5 pb-1">
                  <h3 className="text-sm leading-snug font-bold text-foreground sm:text-base">
                    {course.title}
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {course.provider} · {course.level}
                  </p>

                  <div className="mt-auto pt-3">
                    <Badge
                      variant="secondary"
                      className="rounded-md bg-secondary px-2.5 py-1 text-xs font-semibold text-primary"
                    >
                      {course.skill}
                    </Badge>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>

      </div>
    </section>
  )
}
