import { ArrowRight, Briefcase } from "lucide-react"

import { Button } from "@/components/ui/button"

export function FinalCtaSection() {
  return (
    <section
      id="tentang"
      className="relative scroll-mt-20 overflow-hidden bg-deep py-16 text-primary-foreground sm:py-20 lg:py-24"
    >
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 1440 420"
        preserveAspectRatio="none"
        className="drift-x pointer-events-none absolute inset-y-0 left-0 h-full w-[125%] text-primary/50"
      >
        <path
          d="M-60 90 C 220 20, 480 160, 760 95 C 1040 30, 1260 140, 1500 75"
          fill="none"
          stroke="currentColor"
          strokeWidth="36"
          className="stroke-current"
        />
        <path
          d="M-60 215 C 260 135, 520 295, 820 215 C 1100 140, 1280 260, 1500 195"
          fill="none"
          stroke="currentColor"
          strokeWidth="44"
          className="stroke-current text-teal/10"
        />
        <path
          d="M-60 345 C 240 275, 560 400, 860 325 C 1140 255, 1300 370, 1500 315"
          fill="none"
          stroke="currentColor"
          strokeWidth="32"
          className="stroke-current"
        />
      </svg>

      <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <div className="reveal">
          <div className="inline-flex items-center justify-center gap-2">
            <span
              aria-hidden="true"
              className="size-2 shrink-0 rounded-full bg-highlight"
            />
            <p className="text-xs font-medium tracking-widest text-primary-foreground/90 uppercase">
              Langkah Pertama Persiapan Karier
            </p>
          </div>

          <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-bold tracking-tight text-primary-foreground sm:text-4xl lg:text-5xl lg:leading-[1.15]">
            Kariermu dimulai dari langkah berikutnya.
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-primary-foreground/90 sm:text-base">
            Kenali keterampilanmu dan mulai kembangkan kemampuan yang relevan
            dengan tujuan kariermu.
          </p>
        </div>

        <div className="reveal mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-5">
          <Button
            asChild
            size="lg"
            className="group h-12 w-full rounded-xl border-0 bg-highlight px-7 text-sm font-bold text-highlight-foreground shadow-sm hover:bg-highlight/90 focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-deep sm:h-14 sm:w-auto sm:text-base"
          >
            <a href="/analisis">
              <span>Mulai Analisis CV</span>
              <ArrowRight
                className="size-5 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                aria-hidden="true"
              />
            </a>
          </Button>

          <a
            href="#cara-kerja"
            className="inline-flex min-h-11 items-center justify-center rounded-md px-3 text-sm font-medium text-primary-foreground/90 transition-colors hover:text-primary-foreground hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-highlight focus-visible:ring-offset-2 focus-visible:ring-offset-deep"
          >
            Pelajari cara kerja sistem
          </a>
        </div>

        <div className="reveal mx-auto mt-10 flex max-w-2xl flex-col items-center gap-3 border-t border-primary-foreground/15 pt-6">
          <div className="flex items-start gap-3 text-left sm:items-center sm:text-center">
            <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-foreground/10 text-highlight sm:mt-0">
              <Briefcase className="size-4" aria-hidden="true" />
            </span>
            <p className="text-xs leading-relaxed text-primary-foreground/90 sm:text-sm">
              <strong className="font-semibold text-primary-foreground">
                Mendukung SDG 8:
              </strong>{" "}
              Pekerjaan Layak dan Pertumbuhan Ekonomi melalui persiapan karier
              terarah bagi talenta muda Indonesia.
            </p>
          </div>

          <p className="text-xs leading-relaxed text-primary-foreground/85">
            Hasil analisis adalah alat bantu keputusan, bukan jaminan kerja.
          </p>
        </div>
      </div>
    </section>
  )
}
