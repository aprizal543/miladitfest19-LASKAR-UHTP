import type {
  AnalysisResult,
  RecommendationResponse,
} from "@/api/client"

const QUOTE_CV_2 =
  "Mengolah data laporan bulanan dengan Microsoft Excel selama magang dan menyusun ringkasannya untuk atasan."
const QUOTE_CV_3 =
  "Merancang dan membuat dashboard penjualan sederhana untuk proyek kelas analisis bisnis."
const QUOTE_CV_4 =
  "Mengikuti mata kuliah statistika dasar dan pengolahan data kuantitatif."

const NEED_ID_SQL = "22222222-2222-4222-8222-222222222201"
const NEED_ID_BI = "22222222-2222-4222-8222-222222222202"
const NEED_ID_VIZ = "22222222-2222-4222-8222-222222222203"

export const SYNTHETIC_ANALYSIS: AnalysisResult = {
  analysis_id: "11111111-1111-4111-8111-111111111111",
  analysis_revision: 1,
  state: "analysis_ready",
  requirements: [
    {
      requirement_id: "req-01",
      text: "Microsoft Excel",
      source_quote:
        "Wajib mampu mengolah data harian menggunakan Microsoft Excel untuk peran Analis Data Junior.",
      importance: "required",
      alternative_group_id: null,
      alternative_logic: null,
      evidence_refs: ["jd-01"],
    },
    {
      requirement_id: "req-02",
      text: "SQL",
      source_quote:
        "Menguasai SQL untuk menarik dan menggabungkan data dari basis data internal.",
      importance: "required",
      alternative_group_id: null,
      alternative_logic: null,
      evidence_refs: ["jd-02"],
    },
    {
      requirement_id: "req-03",
      text: "Visualisasi data",
      source_quote:
        "Terbiasa menyusun visualisasi data yang jelas untuk laporan berkala tim.",
      importance: "required",
      alternative_group_id: null,
      alternative_logic: null,
      evidence_refs: ["jd-03"],
    },
    {
      requirement_id: "req-04",
      text: "Power BI atau Tableau",
      source_quote:
        "Pengalaman memakai Power BI atau Tableau menjadi nilai tambah bagi kandidat.",
      importance: "preferred",
      alternative_group_id: "alt-01",
      alternative_logic: "or",
      evidence_refs: ["jd-04"],
    },
    {
      requirement_id: "req-05",
      text: "Statistika dasar",
      source_quote:
        "Memahami konsep statistika dasar untuk membaca tren dan anomali penjualan.",
      importance: "preferred",
      alternative_group_id: null,
      alternative_logic: null,
      evidence_refs: ["jd-05"],
    },
    {
      requirement_id: "req-06",
      text: "Komunikasi hasil analisis",
      source_quote:
        "Mampu menyampaikan ringkasan hasil analisis secara tertulis maupun lisan kepada tim terkait.",
      importance: "unspecified",
      alternative_group_id: null,
      alternative_logic: null,
      evidence_refs: ["jd-06"],
    },
  ],
  evidence_mappings: [
    {
      requirement_id: "req-01",
      evidence_refs: ["cv-2"],
      validated_quotes: [QUOTE_CV_2],
      status: "supported",
      importance: "required",
      action: "maintain",
      rationale:
        "CV memuat pengalaman langsung mengolah data laporan bulanan dengan Microsoft Excel selama magang.",
    },
    {
      requirement_id: "req-02",
      evidence_refs: [],
      validated_quotes: [],
      status: "not_found",
      importance: "required",
      action: "learn",
      rationale:
        "Bukti penggunaan SQL belum ditemukan pada CV ini, dan hal tersebut bukan berarti kamu tidak menguasai SQL.",
    },
    {
      requirement_id: "req-03",
      evidence_refs: ["cv-3"],
      validated_quotes: [QUOTE_CV_3],
      status: "insufficient",
      importance: "required",
      action: "improve_cv",
      rationale:
        "CV mencatat pembuatan dashboard penjualan untuk proyek kelas, tetapi belum merinci jenis visualisasi, alat, atau hasilnya.",
    },
    {
      requirement_id: "req-04",
      evidence_refs: [],
      validated_quotes: [],
      status: "not_found",
      importance: "preferred",
      action: "learn",
      rationale:
        "Bukti penggunaan Power BI atau Tableau belum ditemukan di CV, dan itu tidak berarti kamu tidak menguasai salah satunya.",
    },
    {
      requirement_id: "req-05",
      evidence_refs: ["cv-4"],
      validated_quotes: [QUOTE_CV_4],
      status: "uncertain",
      importance: "preferred",
      action: "clarify",
      rationale:
        "CV baru mencatat mata kuliah statistika dasar sehingga penerapannya pada pengolahan data nyata perlu dikonfirmasi.",
    },
    {
      requirement_id: "req-06",
      evidence_refs: ["cv-2"],
      validated_quotes: [QUOTE_CV_2],
      status: "supported",
      importance: "unspecified",
      action: "maintain",
      rationale:
        "CV menunjukkan pengalaman menyusun ringkasan laporan bulanan untuk atasan selama magang.",
    },
  ],
  development_priorities: [
    {
      skill_id: null,
      skill_label: "SQL",
      related_requirement_ids: ["req-02"],
      action: "learn",
      rationale:
        "SQL termasuk kebutuhan wajib untuk Analis Data Junior dan buktinya belum ditemukan pada CV saat ini.",
    },
    {
      skill_id: null,
      skill_label: "Visualisasi data",
      related_requirement_ids: ["req-03"],
      action: "improve_cv",
      rationale:
        "Proyek dashboard penjualan sudah tercantum, tetapi perlu dilengkapi detail alat dan dampak agar bukti lebih jelas.",
    },
    {
      skill_id: null,
      skill_label: "Statistika dasar",
      related_requirement_ids: ["req-05"],
      action: "clarify",
      rationale:
        "Pencantuman mata kuliah statistika dasar perlu diperjelas dengan contoh penerapannya bila memang ada.",
    },
  ],
  cv_suggestions: [
    {
      suggestion:
        "Sebutkan alat visualisasi yang dipakai serta hasil utama pada proyek dashboard penjualan bila memang pernah kamu kerjakan.",
      fact_refs: ["fact-3"],
      rationale:
        "Memperkuat bukti proyek dashboard yang sudah tercatat di CV tanpa menambahkan klaim baru.",
    },
    {
      suggestion:
        "Jelaskan contoh penerapan statistika dasar pada tugas, proyek, atau magang jika memang sesuai dengan pengalamanmu.",
      fact_refs: ["fact-5"],
      rationale:
        "Membantu memperjelas fakta statistika dasar yang saat ini baru tercatat sebagai mata kuliah.",
    },
  ],
  learning_needs: [
    {
      learning_need_id: NEED_ID_SQL,
      requirement_id: "req-02",
      skill_names: ["SQL"],
      alternative_group_id: null,
      alternative_logic: null,
      evidence_status: "not_found",
      reason:
        "SQL menjadi kebutuhan wajib dan belum ditemukan buktinya di CV; konfirmasi apakah ingin dipelajari atau sudah dikuasai.",
      confirmation_state: "pending",
    },
    {
      learning_need_id: NEED_ID_BI,
      requirement_id: "req-04",
      skill_names: ["Power BI", "Tableau"],
      alternative_group_id: "alt-01",
      alternative_logic: "or",
      evidence_status: "not_found",
      reason:
        "Salah satu alat antara Power BI atau Tableau diutamakan pada lowongan dan belum ditemukan di CV.",
      confirmation_state: "pending",
    },
    {
      learning_need_id: NEED_ID_VIZ,
      requirement_id: "req-03",
      skill_names: ["Visualisasi data"],
      alternative_group_id: null,
      alternative_logic: null,
      evidence_status: "insufficient",
      reason:
        "Proyek dashboard sudah tercatat di CV, tetapi rincian keterampilan visualisasi data masih perlu diperkuat.",
      confirmation_state: "pending",
    },
  ],
  limitations: [
    "Data contoh sintetis. Status bukti tidak menyimpulkan kemampuan pengguna.",
  ],
}

export const SYNTHETIC_RECOMMENDATIONS: RecommendationResponse = {
  analysis_revision: 1,
  state: "available",
  learning_need_confirmations: [
    {
      learning_need_id: NEED_ID_SQL,
      confirmation_state: "willing_to_learn",
    },
    {
      learning_need_id: NEED_ID_BI,
      confirmation_state: "willing_to_learn",
    },
    {
      learning_need_id: NEED_ID_VIZ,
      confirmation_state: "already_mastered",
    },
  ],
  courses: [
    {
      course_id: "33333333-3333-4333-8333-333333333301",
      title: "Dasar SQL untuk Pengolahan Data Bisnis",
      provider: "Penyedia Contoh A",
      official_url: "https://kursus.example.invalid/sql-dasar",
      skill_tags: ["SQL"],
      difficulty: "beginner",
      language: "id",
      access_price: "Gratis",
      duration_minutes: 180,
      prerequisites: [],
      metadata_verified_at: "2026-12-01T12:00:00Z",
      reason:
        "Sesuai untuk kebutuhan wajib SQL dengan latihan kueri tabel dari tingkat pemula.",
    },
    {
      course_id: "33333333-3333-4333-8333-333333333302",
      title: "Pengantar Dashboard Interaktif dengan Power BI",
      provider: "Penyedia Contoh B",
      official_url: "https://kursus.example.invalid/power-bi-pemula",
      skill_tags: ["Power BI"],
      difficulty: "beginner",
      language: "id",
      access_price: "Gratis",
      duration_minutes: 240,
      prerequisites: ["Microsoft Excel"],
      metadata_verified_at: "2026-12-01T12:00:00Z",
      reason:
        "Memenuhi salah satu alternatif kebutuhan Power BI atau Tableau untuk tingkat pemula.",
    },
    {
      course_id: "33333333-3333-4333-8333-333333333303",
      title: "Practical Visual Analytics with Tableau",
      provider: "Penyedia Contoh C",
      official_url: "https://kursus.example.invalid/tableau-interaktif",
      skill_tags: ["Tableau"],
      difficulty: "intermediate",
      language: "en",
      access_price: "Berbayar",
      duration_minutes: null,
      prerequisites: ["Visualisasi data"],
      metadata_verified_at: "2026-12-01T12:00:00Z",
      reason:
        "Alternatif lanjutan untuk kebutuhan Tableau dengan studi kasus pelaporan bisnis.",
    },
  ],
  applied_constraints: [
    "Menampilkan kursus untuk kebutuhan belajar yang dipilih (SQL dan Power BI atau Tableau).",
    "Mengutamakan materi berbahasa Indonesia dan tingkat pemula terlebih dahulu.",
  ],
  message:
    "Menampilkan 3 kursus contoh sintetis yang sesuai dengan kebutuhan belajar pilihanmu.",
}
