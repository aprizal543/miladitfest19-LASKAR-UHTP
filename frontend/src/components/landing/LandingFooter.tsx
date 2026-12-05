import { Clock } from "lucide-react"

import { Separator } from "@/components/ui/separator"

export function LandingFooter() {
  return (
    <footer className="border-t border-background/15 bg-foreground text-background">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="flex flex-col gap-4 md:col-span-5">
            <div className="flex items-center gap-3">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-md border border-background/15 bg-background/10">
                <img
                  src="/landing/logo-mark.png"
                  alt=""
                  aria-hidden="true"
                  className="size-7 object-contain"
                />
              </span>
              <div className="flex items-center gap-2">
                <span className="text-base font-semibold tracking-tight text-background">
                  FixKarier Indonesia
                </span>
                <span className="rounded-sm border border-background/15 bg-background/10 px-1.5 py-0.5 text-[10px] font-medium text-background/75">
                  ID
                </span>
              </div>
            </div>

            <p className="max-w-sm text-sm leading-relaxed text-background/75">
              Platform persiapan karier berbasis bukti untuk talenta muda Indonesia.
              Bandingkan CV dengan kualifikasi lowongan, temukan celah skill,
              dan susun langkah belajar yang terukur.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 md:col-span-4">
            <div>
              <h3 className="text-xs font-semibold tracking-wider text-background/65 uppercase">
                Navigasi
              </h3>
              <ul className="mt-3 flex flex-col gap-2 text-sm text-background/80">
                <li>
                  <a
                    href="#beranda"
                    className="rounded-sm transition-colors hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-foreground"
                  >
                    Beranda
                  </a>
                </li>
                <li>
                  <a
                    href="#fitur"
                    className="rounded-sm transition-colors hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-foreground"
                  >
                    Fitur Utama
                  </a>
                </li>
                <li>
                  <a
                    href="#cara-kerja"
                    className="rounded-sm transition-colors hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-foreground"
                  >
                    Cara Kerja
                  </a>
                </li>
                <li>
                  <a
                    href="#tentang"
                    className="rounded-sm transition-colors hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-foreground"
                  >
                    Komitmen SDG 8
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold tracking-wider text-background/65 uppercase">
                Mulai
              </h3>
              <ul className="mt-3 flex flex-col gap-2 text-sm text-background/80">
                <li>
                  <a
                    href="/analisis"
                    className="rounded-sm transition-colors hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-foreground"
                  >
                    Mulai Analisis CV
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col gap-4 md:col-span-3">
            <p className="text-xs font-medium text-background/70">
              Mendukung standar &amp; komitmen
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-sm border border-background/15 bg-background/10 text-[11px] font-semibold text-background">
                  SDG8
                </span>
                <span className="text-[11px] leading-tight text-background/75">
                  Pekerjaan
                  <br />
                  Layak
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-sm border border-background/15 bg-background/10 text-background">
                  <Clock className="size-4" aria-hidden="true" />
                </span>
                <span className="text-[11px] leading-tight text-background/75">
                  Sesi Analisis
                  <br />
                  Sementara
                </span>
              </div>
            </div>

            <p className="text-sm font-semibold text-background">
              <span className="text-primary">#SiapKerjaTerukur</span> bersama
              FixKarier
            </p>
          </div>
        </div>

        <Separator className="my-8 bg-background/15" />

        <div className="flex flex-col gap-2 text-xs text-background/70 sm:flex-row sm:items-center sm:justify-between">
          <p>Hasil analisis adalah alat bantu keputusan, bukan jaminan kerja.</p>
          <p>&copy; 2026 FixKarier. Seluruh hak cipta dilindungi.</p>
        </div>
      </div>
    </footer>
  )
}
