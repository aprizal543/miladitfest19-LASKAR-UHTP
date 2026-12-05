import { GuidancePreview } from "@/components/landing/GuidancePreview"

export function GuidanceSection() {
  return (
    <section className="overflow-hidden bg-cream py-14 sm:py-20">
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Shape dekoratif di belakang blob sage, gaya sama dengan hero */}
        <div
          aria-hidden="true"
          className="float-slow pointer-events-none absolute -top-8 right-2 size-36 rounded-full bg-highlight/40 sm:size-48 lg:-top-10 lg:right-6 lg:size-56"
        />
        <div
          aria-hidden="true"
          className="float-slow pointer-events-none absolute -bottom-10 -left-4 h-40 w-44 rounded-[62%_38%_54%_46%/44%_58%_42%_56%] bg-teal/20 [animation-delay:-4s] sm:h-52 sm:w-56 lg:-left-10"
        />
        <div className="relative rounded-[32px_64px_36px_52px] bg-sage px-6 py-10 sm:rounded-[40px_88px_48px_72px] sm:px-10 sm:py-12 lg:rounded-none lg:bg-transparent lg:px-14 lg:pt-10 lg:pb-12">
          {/* Blob sage organik membungkus judul dan isi pada layar lebar */}
          <svg
            aria-hidden="true"
            focusable="false"
            viewBox="0 0 1120 540"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 hidden h-full w-full text-sage lg:block"
          >
            <path
              d="M 118 6 L 728 6 C 810 6, 840 94, 922 94 L 1058 94 Q 1114 94, 1114 150 L 1114 480 Q 1114 534, 1058 534 L 210 534 C 122 534, 66 476, 54 394 C 42 316, 44 258, 24 192 C 4 126, 22 6, 118 6 Z"
              fill="currentColor"
            />
          </svg>

          <div className="relative z-10">
            <h2 className="reveal text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:max-w-[66%]">
              Persiapkan karier dengan lebih terarah
            </h2>

            <div className="mt-8 grid items-center gap-8 lg:mt-10 lg:grid-cols-12 lg:gap-10">
              <div className="min-w-0 lg:col-span-5 lg:pl-6">
                <h3 className="reveal text-2xl leading-snug font-bold tracking-tight text-foreground sm:text-3xl">
                  Dari isi CV ke rencana belajar yang jelas
                </h3>
                <p className="reveal reveal-late mt-4 text-sm leading-relaxed text-foreground/80 sm:text-base">
                  FixKarier membandingkan bukti di CV dengan kebutuhan lowongan,
                  lalu menyusun prioritas belajar dari keterampilan yang belum
                  ditemukan atau buktinya belum cukup.
                </p>
              </div>

              <div className="min-w-0 lg:col-span-7">
                <GuidancePreview />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
