import { ArrowRight, FileText } from "lucide-react"

import { DecorShape } from "@/components/landing/DecorShape"
import { HeroAnimation } from "@/components/landing/HeroAnimation"
import { Button } from "@/components/ui/button"

export function HeroSection() {
  return (
    <section
      id="beranda"
      className="relative scroll-mt-20 overflow-hidden bg-cream py-12 sm:py-16 lg:py-24"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        <div className="min-w-0 lg:col-span-6">
          <h1 className="text-[2rem] leading-[1.25] font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl xl:text-[3.5rem] xl:leading-[1.2]">
            Kenali{" "}
            <span className="rounded-lg bg-highlight/70 px-2 py-0.5 box-decoration-clone">
              potensimu.
            </span>
            <br />
            Bangun{" "}
            <span className="rounded-lg bg-highlight/70 px-2 py-0.5 box-decoration-clone">
              kariermu.
            </span>
          </h1>

          <p className="mt-5 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
            Analisis CV, pahami kebutuhan pekerjaan, dan temukan langkah
            pengembangan keterampilan yang relevan.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button
              asChild
              size="lg"
              className="group h-12 rounded-xl px-6 text-sm font-semibold shadow-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-cream sm:text-base"
            >
              <a href="/analisis">
                <span>Mulai Analisis CV</span>
                <ArrowRight
                  className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                  aria-hidden="true"
                />
              </a>
            </Button>

            <Button
              asChild
              variant="secondary"
              size="lg"
              className="h-12 rounded-xl border-0 bg-secondary px-6 text-sm font-medium text-primary shadow-none hover:bg-secondary/80 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-cream sm:text-base"
            >
              <a href="#cara-kerja">Lihat Cara Kerja</a>
            </Button>
          </div>

          <p className="mt-5 flex items-center gap-2 text-sm text-muted-foreground">
            <FileText className="size-4 shrink-0 text-primary" aria-hidden="true" />
            <span>Mendukung format PDF &amp; DOCX</span>
          </p>
        </div>

        <div className="relative min-w-0 lg:col-span-6">
          <DecorShape className="-top-8 -left-8 size-32 rotate-12 bg-highlight/40 sm:size-44" />
          <DecorShape className="-right-6 -bottom-8 h-44 w-36 -rotate-6 bg-teal/20 [animation-delay:-4s] sm:h-52 sm:w-44" />
          <DecorShape className="top-10 -right-5 size-14 rotate-45 bg-sage/70 [animation-delay:-2s]" />

          <div className="relative z-10 rounded-3xl bg-card shadow-md transition duration-300 hover:-translate-y-1 hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0">
            <HeroAnimation />
          </div>
        </div>
      </div>
    </section>
  )
}
