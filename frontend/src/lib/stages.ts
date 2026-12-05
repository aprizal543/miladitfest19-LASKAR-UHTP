import type { LucideIcon } from "lucide-react"
import {
  Compass,
  FileCheck2,
  FileSearch,
  FileUp,
  Target,
} from "lucide-react"

export type StageNumber = 1 | 2 | 3 | 4 | 5

export type StageDefinition = {
  step: StageNumber
  code: string
  title: string
  shortLabel: string
  description: string
  icon: LucideIcon
}

export const STAGES: readonly StageDefinition[] = [
  {
    step: 1,
    code: "01",
    title: "Unggah CV",
    shortLabel: "Unggah CV",
    description:
      "Unggah CV berformat PDF atau DOCX berbasis teks untuk dibaca dan diekstrak faktanya.",
    icon: FileUp,
  },
  {
    step: 2,
    code: "02",
    title: "Konfirmasi Informasi",
    shortLabel: "Konfirmasi Info",
    description:
      "Periksa, perbaiki, dan konfirmasi fakta CV yang diekstrak sebelum masuk ke analisis.",
    icon: FileCheck2,
  },
  {
    step: 3,
    code: "03",
    title: "Tentukan Target Karier",
    shortLabel: "Target Karier",
    description:
      "Masukkan peran tujuan dan deskripsi pekerjaan sebagai acuan kebutuhan keterampilan.",
    icon: Target,
  },
  {
    step: 4,
    code: "04",
    title: "Analisis Keterampilan",
    shortLabel: "Analisis",
    description:
      "Tinjau pemetaan bukti CV terhadap kebutuhan pekerjaan, status bukti, dan prioritas pengembangan.",
    icon: FileSearch,
  },
  {
    step: 5,
    code: "05",
    title: "Dapatkan Rekomendasi",
    shortLabel: "Rekomendasi",
    description:
      "Konfirmasi kebutuhan belajar, atur preferensi, dan lihat rekomendasi kursus serta saran perbaikan CV.",
    icon: Compass,
  },
] as const

export type StageProgress = {
  current: StageNumber
  unlocked: StageNumber
}

// ponytail: ganti tipe parameter menjadi SessionState dari src/api/schema.d.ts setelah kontrak API dibekukan.
export function getStageProgress(state?: string): StageProgress {
  switch (state) {
    case "awaiting_cv_confirmation":
      return { current: 2, unlocked: 2 }
    case "cv_confirmed":
    case "awaiting_target":
      return { current: 3, unlocked: 3 }
    case "analysis_processing":
      return { current: 4, unlocked: 4 }
    case "analysis_ready":
      return { current: 4, unlocked: 5 }
    case "recommendations_ready":
      return { current: 5, unlocked: 5 }
    default:
      return { current: 1, unlocked: 1 }
  }
}
