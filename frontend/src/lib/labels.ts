import type {
  CvFact,
  EvidenceStatus,
  Importance,
  SuggestedAction,
} from "@/api/client"

export type EvidenceStatusStyle = {
  label: string
  badgeClassName: string
  barClassName: string
}

export const EVIDENCE_STATUS: Record<EvidenceStatus, EvidenceStatusStyle> = {
  supported: {
    label: "Didukung Bukti",
    badgeClassName: "bg-success/10 text-success border-success/20",
    barClassName: "bg-success",
  },
  insufficient: {
    label: "Bukti Belum Cukup",
    badgeClassName: "bg-warning/10 text-warning border-warning/20",
    barClassName: "bg-warning",
  },
  not_found: {
    label: "Belum Ditemukan",
    badgeClassName: "bg-muted text-muted-foreground border-border",
    barClassName: "bg-muted-foreground/40",
  },
  uncertain: {
    label: "Perlu Konfirmasi",
    badgeClassName: "bg-uncertain/10 text-uncertain border-uncertain/20",
    barClassName: "bg-uncertain",
  },
}

export const IMPORTANCE_LABEL: Record<Importance, string> = {
  required: "Wajib",
  preferred: "Diutamakan",
  unspecified: "Tidak ditandai",
}

export const ACTION_LABEL: Record<SuggestedAction, string> = {
  maintain: "Pertahankan",
  improve_cv: "Perbaiki CV",
  learn: "Pelajari",
  clarify: "Perjelas",
}

export const FACT_CATEGORY_LABEL: Record<CvFact["category"], string> = {
  education: "Pendidikan",
  experience: "Pengalaman",
  project: "Proyek",
  skill: "Keterampilan",
  certification: "Sertifikasi",
  other: "Lainnya",
}

// ponytail: kode bahasa id/en dan tingkat beginner dari contoh kontrak; intermediate/advanced asumsi, cocokkan dengan katalog backend.
export const LANGUAGE_LABEL: Record<string, string> = {
  id: "Indonesia",
  en: "Inggris",
}

export const DIFFICULTY_LABEL: Record<string, string> = {
  beginner: "Pemula",
  intermediate: "Menengah",
  advanced: "Lanjutan",
}
