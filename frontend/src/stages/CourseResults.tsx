import {
  BarChart3,
  Clock,
  ExternalLink,
  GraduationCap,
  Languages,
  SlidersHorizontal,
} from "lucide-react"

import type { CourseCard, RecommendationResponse } from "@/api/client"
import { DecorShape } from "@/components/landing/DecorShape"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Separator } from "@/components/ui/separator"
import {
  DIFFICULTY_LABEL,
  EVIDENCE_STATUS,
  LANGUAGE_LABEL,
} from "@/lib/labels"

type EmptyRecommendationState = Exclude<
  RecommendationResponse["state"],
  "available"
>

const EMPTY_STATE_COPY: Record<
  EmptyRecommendationState,
  { title: string; guidance: string }
> = {
  needs_confirmation: {
    title: "Pilihan belajar belum lengkap",
    guidance: "Lengkapi pilihan lewat tombol Atur rencana belajar.",
  },
  no_learning_selected: {
    title: "Belum ada keterampilan yang dipilih",
    guidance: "Pilih Mau mempelajari pada minimal satu keterampilan agar kursus dicarikan.",
  },
  catalog_unavailable: {
    title: "Katalog kursus belum tersedia",
    guidance: "Katalog kursus sedang tidak tersedia. Coba lagi nanti.",
  },
  no_eligible_course: {
    title: "Belum ada kursus yang sesuai",
    guidance: "Tidak ada kursus di katalog yang memenuhi semua preferensi wajib. Coba longgarkan preferensi yang ditandai wajib.",
  },
}

const FREE_PRICE_KEYS = new Set(["free", "gratis", "0", "rp0"])
const VERIFIED_DATE_FORMATTER = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
})

function formatDuration(minutes: number | null | undefined): string {
  if (minutes == null || minutes <= 0) return "Durasi belum diketahui"
  return minutes % 60 === 0 ? `${minutes / 60} jam` : `${minutes} menit`
}

function formatMappedLabel(
  value: string | null | undefined,
  labels: Record<string, string>,
  fallback: string
): string {
  const trimmed = value?.trim()
  if (!trimmed) return fallback
  return labels[trimmed.toLowerCase()] ?? trimmed
}

function formatVerifiedDate(isoDate: string): string {
  const parsed = new Date(isoDate)
  return Number.isNaN(parsed.getTime())
    ? isoDate
    : VERIFIED_DATE_FORMATTER.format(parsed)
}

function isSafeHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl)
    return parsed.protocol === "https:" || parsed.protocol === "http:"
  } catch {
    return false
  }
}

function PriceBadge({ accessPrice }: { accessPrice: string | null | undefined }) {
  const trimmed = accessPrice?.trim() ?? ""
  if (!trimmed) {
    return (
      <Badge variant="outline" className="text-muted-foreground">
        Harga belum diketahui
      </Badge>
    )
  }

  const normalized = trimmed.toLowerCase().replace(/\s+/g, "")
  if (FREE_PRICE_KEYS.has(normalized)) {
    return (
      <Badge variant="outline" className={EVIDENCE_STATUS.supported.badgeClassName}>
        Gratis
      </Badge>
    )
  }

  return <Badge variant="secondary">{trimmed}</Badge>
}

function CourseCardItem({ course }: { course: CourseCard }) {
  const canOpenUrl = isSafeHttpUrl(course.official_url)

  return (
    <article className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <PriceBadge accessPrice={course.access_price} />
        <span className="min-w-0 text-right text-xs break-words text-muted-foreground">
          {course.provider}
        </span>
      </div>

      <div className="space-y-1.5">
        <h3 className="text-base leading-snug font-semibold break-words text-foreground">
          {course.title}
        </h3>
        {course.reason && (
          <p className="text-sm leading-relaxed text-muted-foreground">
            {course.reason}
          </p>
        )}
      </div>

      {course.skill_tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {course.skill_tags.map((tag) => (
            <Badge
              key={tag}
              variant="outline"
              className="max-w-full"
              title={tag}
            >
              <span className="min-w-0 truncate">{tag}</span>
            </Badge>
          ))}
        </div>
      )}

      <dl className="space-y-1.5 pt-1 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <dt className="sr-only">Durasi</dt>
          <Clock className="size-3.5 shrink-0" aria-hidden="true" />
          <dd>{formatDuration(course.duration_minutes)}</dd>
        </div>
        <div className="flex items-center gap-2">
          <dt className="sr-only">Tingkat</dt>
          <BarChart3 className="size-3.5 shrink-0" aria-hidden="true" />
          <dd>{formatMappedLabel(course.difficulty, DIFFICULTY_LABEL, "Tingkat belum diketahui")}</dd>
        </div>
        <div className="flex items-center gap-2">
          <dt className="sr-only">Bahasa</dt>
          <Languages className="size-3.5 shrink-0" aria-hidden="true" />
          <dd>{formatMappedLabel(course.language, LANGUAGE_LABEL, "Bahasa belum diketahui")}</dd>
        </div>
      </dl>

      {course.prerequisites && course.prerequisites.length > 0 && (
        <p className="text-xs leading-relaxed text-muted-foreground">
          <span className="font-medium text-foreground">Prasyarat:</span>{" "}
          {course.prerequisites.join(", ")}
        </p>
      )}

      <div className="mt-auto space-y-3 pt-2">
        <Separator />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-muted-foreground">
            Data diverifikasi {formatVerifiedDate(course.metadata_verified_at)}
          </span>
          {canOpenUrl && (
            <Button variant="ghost" size="sm" className="h-11 rounded-xl md:h-7" asChild>
              <a href={course.official_url} target="_blank" rel="noopener noreferrer">
                <span>Buka situs resmi</span>
                <ExternalLink className="size-3.5" aria-hidden="true" />
                <span className="sr-only">(tab baru)</span>
              </a>
            </Button>
          )}
        </div>
      </div>
    </article>
  )
}

type CourseResultsProps = {
  hasLearningNeeds: boolean
  recommendations: RecommendationResponse | undefined
  onOpenPreferences: () => void
}

export function CourseResults({
  hasLearningNeeds,
  recommendations,
  onOpenPreferences,
}: CourseResultsProps) {
  if (!hasLearningNeeds) {
    return (
      <div className="rounded-xl border border-border bg-cream/40">
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <GraduationCap aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>Analisis ini tidak menghasilkan kebutuhan belajar.</EmptyTitle>
          </EmptyHeader>
        </Empty>
      </div>
    )
  }

  if (!recommendations) {
    return (
      <div className="relative overflow-hidden rounded-xl border border-border bg-cream/40">
        <DecorShape className="-top-6 -left-6 size-16 bg-highlight/40" />
        <DecorShape className="-right-6 -bottom-6 size-20 bg-teal/20" />
        <Empty className="relative z-10 py-10">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <GraduationCap aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>Belum ada rekomendasi</EmptyTitle>
            <EmptyDescription>
              Pilih keterampilan yang ingin dipelajari dan atur preferensi untuk melihat kursus dari katalog FixKarier.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button type="button" size="lg" className="h-11 rounded-xl px-5 font-semibold" onClick={onOpenPreferences}>
              Atur rencana belajar
            </Button>
          </EmptyContent>
        </Empty>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-2.5 rounded-xl border border-border bg-cream/40 p-3.5">
        <SlidersHorizontal className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        {recommendations.applied_constraints.length > 0 ? (
          <ul className="space-y-1 text-sm text-muted-foreground">
            {recommendations.applied_constraints.map((constraint, index) => (
              <li key={`${index}-${constraint}`}>{constraint}</li>
            ))}
          </ul>
        ) : (
          <span className="text-sm text-muted-foreground">Tanpa preferensi wajib.</span>
        )}
      </div>

      <div aria-live="polite" className="space-y-4">
        {recommendations.state === "available" ? (
          <>
            <div className="space-y-1">
              <p className="flex items-center gap-2 text-sm font-medium text-foreground">
                <span className="size-2 shrink-0 rounded-full bg-success" aria-hidden="true" />
                <span>{recommendations.courses.length} kursus dari katalog FixKarier</span>
              </p>
              {recommendations.message && (
                <p className="text-sm text-muted-foreground">{recommendations.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {recommendations.courses.map((course) => (
                <CourseCardItem key={course.course_id} course={course} />
              ))}
            </div>
          </>
        ) : (
          <div className="rounded-xl border border-border bg-cream/40">
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <GraduationCap aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle>{EMPTY_STATE_COPY[recommendations.state].title}</EmptyTitle>
                <EmptyDescription className="space-y-2">
                  {recommendations.message && <p>{recommendations.message}</p>}
                  <p>{EMPTY_STATE_COPY[recommendations.state].guidance}</p>
                  <p>Kursus di luar katalog FixKarier tetap bisa kamu cari sendiri.</p>
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          </div>
        )}
      </div>
    </div>
  )
}
