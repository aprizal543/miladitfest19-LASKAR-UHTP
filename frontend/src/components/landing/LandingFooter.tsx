import { ArrowRight } from "lucide-react"

const LINK_CLASS =
  "inline-flex min-h-11 items-center rounded-sm text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:min-h-0"

const FOOTER_COLUMNS = [
  {
    title: "Navigasi",
    links: [
      { label: "Beranda", href: "#beranda" },
      { label: "Fitur", href: "#fitur" },
      { label: "Cara Kerja", href: "#cara-kerja" },
      { label: "Tentang Kami", href: "#tentang" },
    ],
  },
  {
    title: "Mulai",
    links: [
      { label: "Mulai Analisis CV", href: "/analisis" },
      { label: "Rekomendasi Kursus", href: "#rekomendasi" },
    ],
  },
] as const

const COMMITMENTS = [
  "SDG 8: Pekerjaan Layak",
  "Sesi analisis sementara",
  "Alat bantu keputusan, bukan jaminan kerja",
]

export function LandingFooter() {
  return (
    <footer className="border-t border-border bg-cream bg-[radial-gradient(ellipse_at_22%_35%,var(--secondary),transparent_60%)] text-foreground">
      <div className="mx-auto max-w-6xl px-4 pt-14 pb-12 sm:px-6 lg:px-8 lg:pt-20">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
          <h2 className="max-w-md text-3xl leading-tight font-bold tracking-tight sm:text-4xl lg:text-5xl">
            Kenali potensimu. Bangun kariermu.
          </h2>

          <div className="w-full lg:max-w-md lg:justify-self-end">
            <p className="text-sm font-medium text-foreground">
              Belum tahu harus mulai dari mana?
            </p>
            <div className="mt-4 flex items-center justify-between gap-4 border-b border-foreground/15 pb-4">
              <span className="text-sm text-muted-foreground">
                Lihat lima langkah analisis CV
              </span>
              <a
                href="#cara-kerja"
                className="group inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
              >
                Cara Kerja
                <ArrowRight
                  className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-14 grid gap-10 md:grid-cols-12 lg:mt-20">
          <div className="md:col-span-5">
            <img
              src="/landing/logo-fixkarier.png"
              alt="FixKarier"
              className="h-9 w-auto object-contain"
            />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Platform persiapan karier berbasis bukti untuk talenta muda
              Indonesia.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.title}>
                <h3 className="text-base font-semibold">{column.title}</h3>
                <ul className="mt-4 flex flex-col gap-1 text-sm md:gap-3">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <a href={link.href} className={LINK_CLASS}>
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div>
              <h3 className="text-base font-semibold">Komitmen</h3>
              <ul className="mt-4 flex flex-col gap-3 text-sm text-muted-foreground">
                {COMMITMENTS.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-border bg-foreground/5 px-4 py-4 text-center text-xs text-muted-foreground">
        &copy; 2026 FixKarier · Tim LASKAR UHTP
      </div>
    </footer>
  )
}
