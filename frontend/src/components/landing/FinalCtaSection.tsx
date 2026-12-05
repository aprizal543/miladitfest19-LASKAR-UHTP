import { ArrowRight, Briefcase } from "lucide-react"

import { Button } from "@/components/ui/button"

export function FinalCtaSection() {
  return (
    <section
      id="tentang"
      className="scroll-mt-20 bg-workspace pb-14 sm:pb-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-foreground bg-foreground p-6 text-background sm:p-10 lg:p-14">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="size-2 shrink-0 rounded-full bg-primary"
                />
                <p className="text-xs font-medium tracking-widest text-background/75 uppercase">
                  Langkah Pertama Persiapan Karier
                </p>
              </div>

              <h2 className="mt-4 text-2xl font-bold tracking-tight text-background sm:text-4xl lg:leading-[1.15]">
                Kariermu dimulai dari langkah berikutnya.
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-background/75 sm:text-base">
                Kenali keterampilanmu dan mulai kembangkan kemampuan yang
                relevan dengan tujuan kariermu.
              </p>

              <div className="mt-6 flex items-start gap-3 border-t border-background/15 pt-5">
                <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-md border border-background/15 bg-background/10 text-primary">
                  <Briefcase className="size-4" aria-hidden="true" />
                </span>
                <p className="text-xs leading-relaxed text-background/75 sm:text-sm">
                  <strong className="font-semibold text-background">
                    Mendukung SDG 8:
                  </strong>{" "}
                  Pekerjaan Layak dan Pertumbuhan Ekonomi melalui persiapan
                  karier terarah bagi talenta muda Indonesia.
                </p>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-background/65">
                Hasil analisis adalah alat bantu keputusan, bukan jaminan kerja.
              </p>
            </div>

            <div className="flex flex-col items-stretch gap-3 sm:items-start lg:shrink-0 lg:items-end">
              <Button
                asChild
                size="lg"
                className="h-12 px-7 text-sm font-bold shadow-xs focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-foreground sm:h-14 sm:text-base"
              >
                <a href="/analisis">
                  <span>Mulai Analisis CV</span>
                  <ArrowRight className="size-5" aria-hidden="true" />
                </a>
              </Button>

              <a
                href="#cara-kerja"
                className="inline-flex min-h-11 items-center justify-center rounded-md px-2 text-sm text-background/75 transition-colors hover:text-background hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-foreground"
              >
                Pelajari cara kerja sistem
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
