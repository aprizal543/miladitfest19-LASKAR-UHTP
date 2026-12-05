# Frontend module instructions

Follow the shared [root AGENTS.md](../AGENTS.md), [PRD](../docs/01-product/PRD.md), [SRS](../docs/01-product/SRS.md), [frontend handoff](../docs/04-design/FRONTEND_HANDOFF.md), [design system](../docs/04-design/DESIGN_SYSTEM.md), [UI/UX specification](../docs/04-design/UIUX_SPECIFICATION.md), [authentication architecture](../docs/02-architecture/AUTHENTICATION_ARCHITECTURE.md), canonical [API contract](../docs/03-api/API_CONTRACT.md), and [QA plan](../docs/06-quality/QA_TEST_PLAN.md). Khairul Anuar owns this module and its implementation decisions, provided they preserve shared product requirements and the API contract.

Use React, TypeScript, Vite, Tailwind CSS, shadcn/ui, TanStack Query, Lucide Icons, npm, and Playwright. Implement Indonesian product-facing text and the approved Swiss Light Precision white-dominant direction with Plus Jakarta Sans and existing brand tokens. Cover the landing page, Google login, dashboard, all five analysis stages, evidence visualization, learning priorities, course recommendations, grounded CV suggestions, loading/empty/error/session-expiry states, logout/deletion, responsive/accessibility behavior, API integration, and browser/E2E verification.

Google OAuth happens before CV upload and outside the five stages. Keep the FixKarier JWT in memory only; never place secrets in `VITE_*`. Consume only the canonical OpenAPI contract; contract approval is pending Khairul review and joint freeze. Do not invent API behavior or hardcode integrated analysis results. Do not edit backend/auth-service modules without coordination.

## Aturan agent (agy/Gemini, Claude)

Kalau aturan di sini bertentangan dengan docs di `../docs/`, docs yang menang: laporkan konfliknya, jangan diputuskan sendiri.

### Baca sebelum coding
- Spek tugas yang disebut di prompt (biasanya `../../catatan/spek-aktif/spek-<fitur>.md`), sampai habis.
- Docs yang disebut spek: `../docs/04-design/DESIGN_SYSTEM.md` (token, font, komponen), `../docs/04-design/UIUX_SPECIFICATION.md` (isi layar, label, state), `../docs/04-design/FRONTEND_HANDOFF.md` (layout, komponen, sesi, error), `../docs/03-api/API_CONTRACT.md` dan `../docs/03-api/openapi-contract.yaml` (hanya kalau tugas menyentuh API).
- Kode yang akan disentuh, sampai paham alurnya. Cek semua pemanggil sebelum mengubah fungsi bersama.

### Stack
React + TypeScript + Vite, Tailwind CSS v4, shadcn/ui (Radix, preset Nova) di `src/components/ui/`, ikon Lucide (`lucide-react`), TanStack Query untuk server state, npm. Alias `@/` = `src/`.

### Prinsip (kode harus bisa dijelaskan tim ke juri)
- Pakai ulang yang sudah ada: komponen di `src/components/ui/`, `cn` di `src/lib/utils.ts`, pola di file sebelah.
- Fitur platform dan stdlib dulu (CSS, `Intl`, `URLSearchParams`, elemen HTML bawaan). **Jangan menambah paket baru.**
- Tanpa abstraksi yang tidak diminta: tanpa interface, factory, config, props, atau mode untuk satu pemakaian; tanpa scaffolding "untuk nanti".
- Diff sependek mungkin. Satu komponen per tanggung jawab: file komponen di atas ±300 baris dipecah per bagian yang berdiri sendiri.
- Jangan menyalin ulang enum atau tipe yang sudah ada di `src/api/schema.d.ts`. Status loading pakai `isPending` dari TanStack Query, bukan state baru.
- Jalan pintas yang disengaja diberi komentar `ponytail:` berisi batas dan jalan upgrade-nya.
- Jangan disederhanakan: validasi input, penanganan error yang mencegah data hilang, keamanan, aksesibilitas dasar (label, fokus terlihat, kontras, keyboard).

### Aturan tetap
- Nama di kode bahasa Inggris. Teks UI bahasa Indonesia sesuai docs; komentar boleh bahasa Indonesia.
- Tanpa em dash atau en dash di teks mana pun. Pakai titik dua, koma, kurung, atau tanda hubung biasa (-).
- Warna lewat token CSS di `src/index.css` (class seperti `bg-primary`), tanpa hex di komponen. Jangan hapus `@custom-variant dark`.
- Tanpa data karangan: tidak ada angka, profil, hasil analisis, testimoni, atau kursus palsu di UI. Fixture hanya di `src/fixtures/synthetic-*` dan hanya tampil di mode fixture (`VITE_USE_FIXTURES=true`). Tanpa banner penanda (keputusan Khairul, 5 Des).
- Jangan menyentuh `.env*`, `package.json`, `package-lock.json`, `node_modules/`, atau folder di luar `frontend/`. Jangan menjalankan `npm install`, `npx shadcn`, atau perintah lain yang mengubah dependency: lanjutkan bagian lain lalu laporkan nama paket atau komponen yang dibutuhkan.
- Semua pekerjaan dilakukan langsung pada `main`; feature branch, branch `develop`, dan pull request bukan alur rutin. Fetch `origin/main` sebelum mulai dan sebelum push. Jika remote lebih baru, sinkronkan secara non-destruktif dan pertahankan semua pekerjaan. Jangan force push, reset destruktif, menghapus pekerjaan Aprizal, atau mengambil alih modul backend/authentication. Commit dan push perubahan frontend yang menjadi tanggung jawab Khairul dengan standar repository.
- Tulis file dengan tool edit bawaan, bukan heredoc, `sed`, atau redirect `>`.
- **Perintah terminal frontend:** `npm run build`, `npm run lint`, `git status`, `git diff`, `git fetch origin main`, `git merge` untuk sinkronisasi aman, `git push origin main`, `ls`, `cat`, `grep`, `find`, `head`, `tail`, `wc`. Jalankan perintah yang menyentuh frontend dari folder `frontend/`, satu perintah per panggilan; jangan gunakan `cd`, `&&`, `node -e`, atau `rm`.

### Definisi selesai
1. `npm run build` dan `npm run lint` lulus (0 error).
2. Balasan terakhir adalah laporan singkat: file yang diubah, keputusan kecil yang diambil sendiri, hasil build dan lint, perintah yang ditolak, file yang perlu dihapus, paket atau komponen yang dibutuhkan, dan yang belum bisa dicek (tampilan di browser dan HP dicek manusia).
