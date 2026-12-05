import { cn } from "@/lib/utils"

const WORKFLOW_STEPS = [
  {
    number: "01",
    title: "Unggah CV",
    description:
      "Format PDF atau DOCX untuk dianalisis struktur dan faktanya.",
  },
  {
    number: "02",
    title: "Konfirmasi Informasi",
    description:
      "Verifikasi keterampilan dan pengalaman yang terdeteksi oleh sistem.",
  },
  {
    number: "03",
    title: "Tentukan Target Karier",
    description:
      "Masukkan deskripsi lowongan kerja sebagai acuan kebutuhan peran.",
  },
  {
    number: "04",
    title: "Analisis Keterampilan",
    description:
      "Pemetaan bukti CV terhadap standar kebutuhan industri terkini.",
  },
  {
    number: "05",
    title: "Dapatkan Rekomendasi",
    description:
      "Langkah konkret perbaikan CV dan prioritas belajar sistematis.",
  },
] as const

export function WorkflowSection() {
  return (
    <section
      id="cara-kerja"
      className="scroll-mt-20 bg-background py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="reveal max-w-2xl">
          <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase sm:text-sm">
            Alur Terstruktur
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Lima langkah menuju karier yang lebih terarah.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Proses diagnosis bertahap yang objektif, tanpa skor instan tanpa
            dasar, memastikan setiap saran dapat dipraktikkan.
          </p>
        </div>

        <div className="relative mt-10 md:mt-14">
          <div
            aria-hidden="true"
            className="reveal-grow-x pointer-events-none hidden md:absolute md:inset-x-[calc(10%-0.5rem)] md:top-5 md:block md:h-px md:bg-primary/30"
          />

          <ol className="grid gap-6 md:grid-cols-5 md:gap-5">
            {WORKFLOW_STEPS.map((step, index) => (
              <li
                key={step.number}
                className={cn(
                  "reveal relative flex items-start gap-4 md:flex-col md:items-center md:gap-0 md:text-center",
                  index > 0 && "reveal-late"
                )}
              >
                {index < WORKFLOW_STEPS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-10 -bottom-6 left-5 w-px -translate-x-1/2 bg-primary/30 md:hidden"
                  />
                )}

                <div className="relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground shadow-sm">
                  {step.number}
                </div>

                <div className="min-w-0 md:mt-4">
                  <h3 className="text-sm font-bold text-foreground sm:text-base">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
