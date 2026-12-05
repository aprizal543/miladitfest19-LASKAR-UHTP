import { ArrowRight, FileText } from "lucide-react"

import { HeroAnimation } from "@/components/landing/HeroAnimation"
import { Button } from "@/components/ui/button"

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
          <HeroAnimation />
        </div>
      </div>
    </section>
  )
}
