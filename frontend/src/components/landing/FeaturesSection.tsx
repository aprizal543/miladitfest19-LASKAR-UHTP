import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Compass,
  FileSearch,
  GitCompareArrows,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { DecorShape } from "@/components/landing/DecorShape"

export function FeaturesSection() {
  return (
    <section
      id="fitur"
      className="relative scroll-mt-20 overflow-hidden bg-cream py-14 sm:py-20"
    >
      <DecorShape className="top-16 -right-6 size-32 rotate-12 bg-highlight/40 sm:size-40" />
      <DecorShape className="bottom-10 -left-12 h-48 w-40 -rotate-12 bg-teal/20 [animation-delay:-4s]" />
      <DecorShape className="top-[55%] left-[47%] size-20 rotate-45 bg-sage/60 [animation-delay:-2s]" />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="reveal max-w-2xl">
          <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase sm:text-sm">
            Mengapa FixKarier Berbeda
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Punya CV saja belum cukup.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            FixKarier membantumu memahami keterampilan yang dibutuhkan pekerjaan
            dan menentukan langkah pengembangan yang tepat.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {/* FITUR 01 */}
          <Card className="reveal flex flex-col justify-between gap-0 rounded-2xl border-0 bg-card p-0 shadow-sm ring-0 transition duration-300 hover:-translate-y-1 hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0">
            <div className="flex flex-col gap-2 p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-muted-foreground">
                  Fitur 01
                </span>
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                  <FileSearch className="size-5" aria-hidden="true" />
                </span>
              </div>
              <h3 className="mt-2 text-base font-bold text-foreground">
                Analisis CV Berbasis Bukti
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Pahami pengalaman dan keterampilan berdasarkan informasi yang
                tercantum dalam CV.
              </p>
            </div>

            <div className="border-t border-border/50 bg-muted p-5">
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-muted-foreground">
                  Ilustrasi bukti CV
                </span>
                <Badge variant="secondary">Contoh</Badge>
              </div>
              <div className="flex flex-col gap-3 rounded-xl border border-border/70 bg-card p-3.5">
                <p className="text-xs leading-relaxed text-foreground italic">
                  &ldquo;Mengolah data penjualan harian dengan Microsoft Excel
                  Pivot&rdquo;
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-sm bg-success/10 px-2 py-0.5 text-[11px] font-semibold text-success">
                    <CheckCircle2 className="size-3 shrink-0" aria-hidden="true" />
                    <span>Didukung Bukti: Excel</span>
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    Konteks Kerja
                  </span>
                </div>
              </div>
            </div>
          </Card>

          {/* FITUR 02 */}
          <Card className="reveal reveal-late flex flex-col justify-between gap-0 rounded-2xl border-0 bg-card p-0 shadow-sm ring-0 transition duration-300 hover:-translate-y-1 hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0">
            <div className="flex flex-col gap-2 p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-muted-foreground">
                  Fitur 02
                </span>
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                  <GitCompareArrows className="size-5" aria-hidden="true" />
                </span>
              </div>
              <h3 className="mt-2 text-base font-bold text-foreground">
                Analisis Skill Gap
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Bandingkan bukti keterampilan dengan persyaratan lowongan yang
                kamu tuju.
              </p>
            </div>

            <div className="border-t border-border/50 bg-muted p-5">
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-muted-foreground">
                  Ilustrasi pemetaan
                </span>
                <Badge variant="secondary">Contoh</Badge>
              </div>
              <div className="flex flex-col gap-2.5 rounded-xl border border-border/70 bg-card p-3.5">
                <div className="flex items-start justify-between gap-2 text-[11px]">
                  <span className="text-muted-foreground">Target Lowongan:</span>
                  <span className="text-right font-semibold text-foreground">
                    SQL Query, Visualisasi Data
                  </span>
                </div>
                <div className="flex items-start justify-between gap-2 text-[11px]">
                  <span className="text-muted-foreground">Bukti CV:</span>
                  <span className="text-right font-medium text-muted-foreground">
                    Proyek Dasar Akademik
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-2">
                  <span className="inline-flex items-center gap-1.5 rounded-sm bg-warning/10 px-2 py-0.5 text-[11px] font-semibold text-warning">
                    <AlertCircle className="size-3 shrink-0" aria-hidden="true" />
                    <span>Kesenjangan: Portofolio</span>
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    Prioritas Utama
                  </span>
                </div>
              </div>
            </div>
          </Card>

          {/* FITUR 03 */}
          <Card className="reveal reveal-late flex flex-col justify-between gap-0 rounded-2xl border-0 bg-card p-0 shadow-sm ring-0 transition duration-300 hover:-translate-y-1 hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0">
            <div className="flex flex-col gap-2 p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-muted-foreground">
                  Fitur 03
                </span>
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                  <BookOpen className="size-5" aria-hidden="true" />
                </span>
              </div>
              <h3 className="mt-2 text-base font-bold text-foreground">
                Rekomendasi Pembelajaran
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Temukan pembelajaran yang relevan dengan kebutuhan, anggaran,
                dan waktu belajarmu.
              </p>
            </div>

            <div className="border-t border-border/50 bg-muted p-5">
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-muted-foreground">
                  Ilustrasi kursus
                </span>
                <Badge variant="secondary">Contoh</Badge>
              </div>
              <div className="flex flex-col gap-2.5 rounded-xl border border-border/70 bg-card p-3.5">
                <div>
                  <p className="text-xs font-bold text-foreground">
                    Dasar SQL untuk Analisis Data
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    Level Pemula, belajar mandiri
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-2">
                  <span className="inline-flex items-center gap-1.5 rounded-sm bg-secondary px-2 py-0.5 text-[11px] font-semibold text-primary">
                    <Compass className="size-3 shrink-0" aria-hidden="true" />
                    <span>Rekomendasi Terarah</span>
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    Kurasi Mandiri
                  </span>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </section>
  )
}
