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
      className="scroll-mt-20 bg-workspace py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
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

        <div className="relative mt-10 border-t border-border pt-8 lg:mt-14 lg:border-t-0 lg:pt-0">
          <div
            aria-hidden="true"
            className="hidden lg:absolute lg:top-6 lg:right-10 lg:left-10 lg:block lg:h-0.5 lg:bg-foreground"
          />

          <ol className="grid gap-6 lg:grid-cols-5 lg:gap-5">
            {WORKFLOW_STEPS.map((step) => (
              <li
                key={step.number}
                className="relative flex items-start gap-4 lg:flex-col lg:items-center lg:gap-0 lg:text-center"
              >
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-foreground bg-card text-sm font-bold text-foreground shadow-xs lg:size-12 lg:text-base">
                  {step.number}
                </div>

                <div className="min-w-0 lg:mt-4">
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
