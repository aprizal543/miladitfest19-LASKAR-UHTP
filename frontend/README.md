# Frontend FixKarier

Khairul Anuar mengelola modul ini: landing page, login Google, dan dashboard lima tahap analisis (Unggah CV, Periksa Isi CV, Tentukan Target Karier, Analisis Keterampilan, Rekomendasi Belajar). Stack: React 19, TypeScript, Vite, Tailwind CSS v4, shadcn/ui (Radix), TanStack Query, Better Auth client `1.7.29`, dan ikon Lucide.

Demo: https://fixkarier-laskar-uhtp.vercel.app (mode fixture).

## Menjalankan lokal

1. Jalankan `npm ci` dari direktori `frontend/`.
2. Buat `.env.local`:
   - `VITE_USE_FIXTURES=true` untuk mode fixture (data sintetis, tanpa backend), atau `false` untuk auth-service dan backend asli.
   - `VITE_API_BASE_URL` dikosongkan supaya API lewat origin yang sama (proxy).
3. Jalankan `npm run dev`, lalu buka http://localhost:5173. Proxy dev meneruskan `/api/auth` ke auth-service (`localhost:3001`) dan `/api/v1` ke backend (`localhost:8000`), jadi cookie Better Auth tetap satu origin.

Pemeriksaan: `npm run build` dan `npm run lint`.

## Mode fixture

Mode fixture memakai `src/fixtures/synthetic-*.ts` untuk demo cadangan dan uji tampilan; `/analisis?state=<SessionState>` membuka tahap tertentu. Panel yang sama dipakai di kedua mode: yang berganti hanya hook `useAuth` (`src/lib/auth.ts`) dan `useAnalysisSession` (`src/api/session.ts`). Data sintetis tidak pernah tampil saat `VITE_USE_FIXTURES=false`.

## Struktur

| Path | Isi |
|---|---|
| `src/App.tsx` | Memilih halaman dari path (`/analisis` atau landing), dimuat terpisah |
| `src/pages/` | `Landing.tsx` dan `Analysis.tsx` (gerbang login, kerangka dashboard, panel aktif) |
| `src/api/` | `client.ts` (fetch + JWT + error envelope), `session.ts` (enam operasi API, ETag, polling), `schema.d.ts` (tipe hasil generate dari `docs/03-api/openapi-contract.yaml`) |
| `src/lib/` | `auth.ts` (Better Auth), `stages.ts` (lima tahap dan tahap yang terbuka per state sesi), `labels.ts` (label Indonesia) |
| `src/stages/` | Panel dan bagian panel tiap tahap |
| `src/components/app/` | Sidebar, header, stepper, bottom bar HP, menu akun, dialog konfirmasi, halaman login |
| `src/components/landing/` | Section landing |
| `src/components/ui/` | Komponen shadcn/ui |

## Keamanan dan data

- JWT FixKarier hanya disimpan di memori dan diambil ulang lewat sesi Better Auth; cookie sesi Better Auth bersifat HttpOnly. `sessionStorage` hanya menyimpan `session_id` analisis.
- Unggah CV hanya bisa dikirim setelah persetujuan pemrosesan dicentang.
- Mutasi memakai `If-Match`; konflik 412 memuat ulang state, dan POST tidak pernah dikirim ulang otomatis.

## Deploy

Vercel, dari direktori `frontend/`: `vercel deploy --prod --build-env VITE_USE_FIXTURES=true` untuk demo fixture. `vercel.json` berisi rewrite SPA; proxy `/api/*` ke auth-service dan backend ditambahkan setelah URL deploy tersedia.

Baca juga [instruksi modul](AGENTS.md), [frontend handoff](../docs/04-design/FRONTEND_HANDOFF.md), [spesifikasi UI/UX](../docs/04-design/UIUX_SPECIFICATION.md), dan [kontrak API](../docs/03-api/API_CONTRACT.md).
