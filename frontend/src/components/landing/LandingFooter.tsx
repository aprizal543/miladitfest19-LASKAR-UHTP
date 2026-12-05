import { Clock } from "lucide-react"

import { Separator } from "@/components/ui/separator"

export function LandingFooter() {
  return (
    <footer className="border-t border-border bg-secondary text-foreground">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="flex flex-col gap-4 md:col-span-5">
            <div className="flex items-center gap-3">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-card shadow-xs">
                <img
                  src="/landing/logo-mark.png"
                  alt=""
                  aria-hidden="true"
                  className="size-7 object-contain"
                />
              </span>
              <div className="flex items-center gap-2">
                <span className="text-base font-semibold tracking-tight text-foreground">
                  FixKarier Indonesia
                </span>
                <span className="rounded-sm border border-border bg-card px-1.5 py-0.5 text-[10px] font-medium text-primary">
                  ID
                </span>
              </div>
            </div>

            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              Platform persiapan karier berbasis bukti untuk talenta muda Indonesia.
              Bandingkan CV dengan kualifikasi lowongan, temukan celah skill,
              dan susun langkah belajar yang terukur.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 md:col-span-4">
            <div>
              <h3 className="text-xs font-semibold tracking-wider text-foreground uppercase">
                Navigasi
              </h3>
              <ul className="mt-3 flex flex-col gap-2 text-sm text-muted-foreground">
                <li>
                  <a
                    href="#beranda"
                    className="rounded-sm transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-secondary"
                  >
                    Beranda
                  </a>
                </li>
                <li>
                  <a
                    href="#fitur"
                    className="rounded-sm transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-secondary"
                  >
                    Fitur Utama
                  </a>
                </li>
                <li>
                  <a
                    href="#cara-kerja"
                    className="rounded-sm transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-secondary"
                  >
                    Cara Kerja
                  </a>
                </li>
                <li>
                  <a
                    href="#tentang"
                    className="rounded-sm transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-secondary"
                  >
                    Komitmen SDG 8
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold tracking-wider text-foreground uppercase">
                Mulai
              </h3>
              <ul className="mt-3 flex flex-col gap-2 text-sm text-muted-foreground">
                <li>
                  <a
                    href="/analisis"
                    className="rounded-sm transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-secondary"
                  >
                    Mulai Analisis CV
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col gap-4 md:col-span-3">
            <p className="text-xs font-medium text-muted-foreground">
              Mendukung standar &amp; komitmen
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-[11px] font-semibold text-primary shadow-xs">
                  SDG8
                </span>
                <span className="text-[11px] leading-tight text-muted-foreground">
                  Pekerjaan
                  <br />
                  Layak
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-primary shadow-xs">
                  <Clock className="size-4" aria-hidden="true" />
                </span>
                <span className="text-[11px] leading-tight text-muted-foreground">
                  Sesi Analisis
                  <br />
                  Sementara
                </span>
              </div>
            </div>

            <p className="text-sm font-semibold text-foreground">
              <span className="text-primary">#SiapKerjaTerukur</span> bersama
              FixKarier
            </p>
          </div>
        </div>

        <Separator className="my-8 bg-border" />

        <div className="flex flex-col gap-2 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>Hasil analisis adalah alat bantu keputusan, bukan jaminan kerja.</p>
          <p>&copy; 2026 FixKarier. Seluruh hak cipta dilindungi.</p>
        </div>
      </div>
    </footer>
  )
}
