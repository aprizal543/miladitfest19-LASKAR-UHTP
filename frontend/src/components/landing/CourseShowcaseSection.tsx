import {
  BarChart3,
  Database,
  PieChart,
  Presentation,
  Search,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
      className="scroll-mt-20 bg-background py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="reveal mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Rekomendasi Kursus Sesuai Kebutuhan Belajarmu
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Kursus dipilih dari kebutuhan belajar yang kamu konfirmasi setelah
            analisis CV, bukan dari daftar populer.
          </p>
        </div>

        <div className="reveal reveal-late mx-auto mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex min-h-11 flex-1 items-center gap-3 rounded-full border border-border bg-card px-4 py-2.5 text-sm text-muted-foreground">
            <Search
              className="size-4 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <span>Kursus muncul setelah CV dan target kariermu dianalisis.</span>
          </div>

          <Button
            asChild
            className="min-h-11 w-full rounded-full px-6 text-sm font-semibold shadow-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:w-auto"
          >
            <a href="/analisis">Mulai Analisis CV</a>
          </Button>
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

        <p className="reveal mt-6 text-center text-xs leading-relaxed text-muted-foreground sm:text-sm">
          Contoh tampilan. Daftar kursus asli berasal dari katalog yang sudah
          diverifikasi dan bisa kosong bila tidak ada yang cocok.
        </p>
      </div>
    </section>
  )
}
