import type { CvProfile, SessionState, SessionView } from "@/api/client"
import {
  SYNTHETIC_ANALYSIS,
  SYNTHETIC_RECOMMENDATIONS,
} from "@/fixtures/synthetic-analysis"

export type SyntheticUser = {
  name: string
  email: string
  image: null
}

export const SYNTHETIC_USER: SyntheticUser = {
  name: "Pengguna Contoh",
  email: "pengguna@contoh.test",
  image: null,
}

const SYNTHETIC_SESSION_ID = "00000000-0000-4000-8000-000000000000"
const SESSION_DURATION_MS = 60 * 60 * 1000

const SYNTHETIC_CV_PROFILE: CvProfile = {
  facts: [
    {
      fact_id: "fact-1",
      category: "education",
      text: "S1 Sistem Informasi, Universitas Contoh",
      confirmation: "confirmed",
      evidence_refs: ["cv-1"],
    },
    {
      fact_id: "fact-2",
      category: "experience",
      text: "Magang administrasi data di Perusahaan Contoh",
      confirmation: "confirmed",
      evidence_refs: ["cv-2"],
    },
    {
      fact_id: "fact-3",
      category: "project",
      text: "Membuat dashboard penjualan untuk proyek kelas",
      confirmation: "confirmed",
      evidence_refs: ["cv-3"],
    },
    {
      fact_id: "fact-4",
      category: "skill",
      text: "Microsoft Excel",
      confirmation: "confirmed",
      evidence_refs: ["cv-2"],
    },
    {
      fact_id: "fact-5",
      category: "skill",
      text: "Statistika dasar",
      confirmation: "needs_confirmation",
      evidence_refs: ["cv-4"],
    },
    {
      fact_id: "fact-6",
      category: "skill",
      text: "Python dasar",
      confirmation: "confirmed",
      evidence_refs: ["cv-5"],
    },
  ],
  evidence_blocks: [
    {
      evidence_id: "cv-1",
      source_type: "cv",
      location: "halaman 1, baris 3",
      quote:
        "Sarjana (S1) Sistem Informasi, Universitas Contoh, lulus tahun 2025.",
    },
    {
      evidence_id: "cv-2",
      source_type: "cv",
      location: "halaman 1, baris 8",
      quote:
        "Mengolah data laporan bulanan dengan Microsoft Excel selama magang dan menyusun ringkasannya untuk atasan.",
    },
    {
      evidence_id: "cv-3",
      source_type: "cv",
      location: "halaman 1, baris 14",
      quote:
        "Merancang dan membuat dashboard penjualan sederhana untuk proyek kelas analisis bisnis.",
    },
    {
      evidence_id: "cv-4",
      source_type: "cv",
      location: "halaman 1, baris 19",
      quote:
        "Mengikuti mata kuliah statistika dasar dan pengolahan data kuantitatif.",
    },
    {
      evidence_id: "cv-5",
      source_type: "cv",
      location: "halaman 1, baris 23",
      quote:
        "Menulis skrip Python dasar untuk membersihkan data tabel pada tugas akhir.",
    },
  ],
}

const STATES_WITH_CV_PROFILE: ReadonlySet<SessionState> = new Set([
  "awaiting_cv_confirmation",
  "cv_confirmed",
  "awaiting_target",
  "analysis_processing",
  "analysis_ready",
  "recommendations_ready",
])

export function syntheticSession(state: SessionState): SessionView {
  const session: SessionView = {
    session_id: SYNTHETIC_SESSION_ID,
    revision: 1,
    state,
    expires_at: new Date(Date.now() + SESSION_DURATION_MS).toISOString(),
  }

  if (STATES_WITH_CV_PROFILE.has(state)) {
    session.cv_profile = SYNTHETIC_CV_PROFILE
  }
  if (state === "analysis_ready" || state === "recommendations_ready") {
    session.analysis = SYNTHETIC_ANALYSIS
  }
  if (state === "recommendations_ready") {
    session.recommendations = SYNTHETIC_RECOMMENDATIONS
  }

  return session
}
