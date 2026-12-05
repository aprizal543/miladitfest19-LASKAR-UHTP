import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileText,
  HelpCircle,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

export function HeroSection() {
  return (
    <section
      id="beranda"
      className="scroll-mt-20 border-b border-border bg-workspace py-12 sm:py-16 lg:py-24"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        <div className="min-w-0 lg:col-span-6">
          <h1 className="text-[2rem] leading-[1.15] font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl xl:text-[3.5rem] xl:leading-[1.1]">
            Kenali potensimu.
            <br />
            Bangun kariermu.
          </h1>

          <p className="mt-5 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
            Analisis CV, pahami kebutuhan pekerjaan, dan temukan langkah
            pengembangan keterampilan yang relevan.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button
              asChild
              size="lg"
              className="h-12 px-6 text-sm font-semibold shadow-xs sm:text-base"
            >
              <a href="/analisis">
                <span>Mulai Analisis CV</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </a>
            </Button>

            <Button
              asChild
              variant="outline"
              size="lg"
              className="h-12 bg-background px-6 text-sm font-medium shadow-xs sm:text-base"
            >
              <a href="#cara-kerja">Lihat Cara Kerja</a>
            </Button>
          </div>

          <p className="mt-5 flex items-center gap-2 text-sm text-muted-foreground">
            <FileText className="size-4 shrink-0" aria-hidden="true" />
            <span>Mendukung format PDF &amp; DOCX</span>
          </p>
        </div>

        <div className="min-w-0 lg:col-span-6">
          <Card className="gap-4 rounded-xl border border-border bg-card p-5 ring-0 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Pemetaan Bukti CV
              </p>
              <Badge variant="secondary">Contoh</Badge>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-3 rounded-lg border border-border bg-workspace p-4">
                <p className="text-xs font-semibold text-foreground">
                  Cuplikan Teks CV
                </p>
                <div className="rounded-md border border-border bg-card p-3">
                  <p className="text-xs leading-relaxed text-foreground">
                    &ldquo;Mengolah data penjualan harian dengan Microsoft Excel
                    Pivot untuk laporan mingguan.&rdquo;
                  </p>
                </div>
                <div className="rounded-md border border-border bg-card p-3">
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    &ldquo;Proyek akademik: aplikasi pengolahan data
                    sederhana.&rdquo;
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3 rounded-lg border border-border bg-workspace p-4">
                <p className="text-xs font-semibold text-foreground">
                  Status Bukti Keterampilan
                </p>

                <div className="flex flex-col gap-2.5">
                  <div className="rounded-md border border-border bg-card p-2.5">
                    <p className="text-xs font-semibold text-foreground">
                      Microsoft Excel
                    </p>
                    <span className="mt-1.5 inline-flex items-center gap-1 rounded-sm bg-success/10 px-2 py-0.5 text-[11px] font-semibold text-success">
                      <CheckCircle2 className="size-3 shrink-0" aria-hidden="true" />
                      <span>Didukung Bukti</span>
                    </span>
                  </div>

                  <div className="rounded-md border border-border bg-card p-2.5">
                    <p className="text-xs font-semibold text-foreground">
                      SQL Query
                    </p>
                    <span className="mt-1.5 inline-flex items-center gap-1 rounded-sm bg-warning/10 px-2 py-0.5 text-[11px] font-semibold text-warning">
                      <AlertCircle className="size-3 shrink-0" aria-hidden="true" />
                      <span>Bukti Belum Cukup</span>
                    </span>
                  </div>

                  <div className="rounded-md border border-border bg-card p-2.5">
                    <p className="text-xs font-semibold text-foreground">
                      Visualisasi Data
                    </p>
                    <span className="mt-1.5 inline-flex items-center gap-1 rounded-sm bg-uncertain/10 px-2 py-0.5 text-[11px] font-semibold text-uncertain">
                      <HelpCircle className="size-3 shrink-0" aria-hidden="true" />
                      <span>Perlu Konfirmasi</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <Separator />

            <p className="text-xs leading-relaxed text-muted-foreground">
              Setiap status merujuk langsung pada bukti tertulis di CV, tanpa
              skor kelayakan otomatis.
            </p>
          </Card>
        </div>
      </div>
    </section>
  )
}
