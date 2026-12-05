# H0 — Official Monorepo Initialization

- **Official repository:** `https://github.com/aprizal543/miladitfest19-LASKAR-UHTP`.
- **Initialization workspace:** `D:\miladitfest19-LASKAR-UHTP` (the user-profile portion of the machine path is excluded from public documentation).
- **Historical documentation source:** `https://github.com/UHTP-LATIHAN/fixkarier-docs`, revision `9956ebca885510670af8ce13d315baf5d38aa014`, checked out in an isolated temporary directory. The source repository was not modified and its history was not imported.
- **Repository decision:** clean-start monorepo. Career logic uses a modular monolith in `backend/`; Better Auth is a separate runtime in `auth-service/` within the same repository.
- **Two-developer ownership:** Aprizal owns `backend/`, `auth-service/`, backend architecture, AI, authentication, database, and integration coordination. Khairul Anuar owns `frontend/`, UI/UX implementation, frontend integration, and frontend/browser tests. Shared decisions are in [Team Responsibilities](TEAM_RESPONSIBILITIES.md).
- **Migrated documents:** PRD, SRS, system architecture, authentication architecture, database design, AI Engine specification, recommendation engine specification, API prose and OpenAPI, design system, UI/UX specification, frontend handoff, decision log, development guidelines, roadmap, and QA plan. The old development log was not carried forward as official history.
- **New documents:** root and module `AGENTS.md` files and READMEs, canonical docs index, team responsibilities, rehearsal lessons learned, official roadmap, `.gitignore`, and this H0 log.
- **Preserved requirements:** five-stage user workflow, pre-upload Google OAuth, MVP exclusions, approved technologies/ports, authentication and database ownership, temporary-data/privacy constraints, deterministic AI responsibilities, design tokens, requirement IDs, acceptance criteria, and API contract version `0.3.0-rc.2`.
- **API status:** Product Owner approval is recorded. Khairul review and joint freeze remain pending. The contract is not frozen or implemented.
- **Provider/model reconciliation:** historical `gemini-3.8-flash` and `gpt-6.1-terra` candidates remain unverified. A single synthetic diagnostic succeeded with `gemini-3.5-flash-lite`; it is recommended for initial verification only. An explicit model decision is required before implementation. No fallback activation or disclosure change is made.
- **Outstanding verification gates:** Khairul/API joint review; explicit provider/model decision; provider processing terms and separate-consent review before real CV use; course permission/catalog verification; OAuth/JWT/JWKS interoperability; database runtime/migrations; and responsive/accessibility verification.
- **Validation:** relative Markdown links and code-fence balance passed; OpenAPI YAML parsed successfully as version `0.3.0-rc.2` with six business operations and `/health`; historical requirement/acceptance ID sets were preserved; Git whitespace check passed. Application source scan found no implementation files. No application tests are claimed.
- **Security review:** no credential patterns remain; no env/key/database files or nested Git repository were found. Historical implementation artifacts, generated clients, migrations, build/dependency output, design images, and real CV/JD data are excluded. Staged paths are documentation, instructions, READMEs, `.gitignore`, and the required skills-directory `.gitkeep` only.
- **Official implementation status:** H0 documentation/repository initialization only. No application implementation, provider request, database access, OAuth execution, or real-CV processing occurred.

## H1.1 — Pembaruan aturan dokumentasi dan kolaborasi Git

- **ID:** H1.1; **waktu:** 2026-12-05 10:57 WIB; **pengembang:** Aprizal dengan bantuan AI agent Codex; **modul:** dokumentasi dan tata kerja.
- **Perubahan:** menetapkan pengembangan langsung pada `main`, sinkronisasi aman sebelum mulai/push, larangan force push dan penimpaan kerja, dokumentasi perubahan bermakna, format commit bahasa Indonesia, serta struktur catatan checkpoint stabil. Aturan diperbarui pada root, modul, panduan, tanggung jawab tim, keputusan, dan roadmap.
- **Pemeriksaan aktual:** tautan Markdown pada dokumen H1.1 lulus; konsistensi aturan direct-to-main lulus; `git diff --check` lulus. Tidak ada pengujian aplikasi karena perubahan hanya dokumentasi.
- **Sinkronisasi:** fetch menemukan commit `31fb097` dari Khairul yang menambah scaffold awal Vite/shadcn dan instruksi frontend. Riwayat digabung non-destruktif; konflik `frontend/AGENTS.md` diselesaikan dengan mempertahankan seluruh panduan Khairul lalu menyelaraskan aturan Git. Source frontend tidak diubah.
- **Kesiapan merge (2026-12-05 11:01 WIB):** seluruh perubahan remote tetap dipertahankan. Direktori `frontend/node_modules` belum tersedia; build/lint tidak dijalankan dan dependency tidak dipasang. Pemeriksaan ini hanya mengubah dokumentasi.
- **Kendala:** sinkronisasi selesai; push checkpoint H1.1 menunggu fetch final dan commit merge.
- **Tahap berikutnya:** push aturan H1.1 ke `main`, lalu lanjutkan inventaris environment dan discovery skills.

## FE1 - Scaffold frontend dan landing page

- **ID:** FE1; **waktu:** 2026-12-05 10.51-11.04 WIB; **pengembang:** Khairul dengan bantuan AI agent (Claude sebagai perencana dan reviewer, agy/Gemini sebagai pelaksana); **modul:** `frontend/`.
- **Perubahan:** scaffold Vite, React, TypeScript, Tailwind CSS v4, dan shadcn/ui (Radix, preset Nova) dengan komponen `button`, `card`, `badge`, `separator` (`31fb097`). Token Swiss Light Precision dari `DESIGN_SYSTEM.md`, font Plus Jakarta Sans, dan landing page enam section (header, hero, fitur, lima tahap, CTA akhir, footer) mengikuti desain Figma tim (`c19e3a4`). Tombol CTA sementara menuju `/analisis`.
- **Penyesuaian terhadap Figma:** bagian pencarian dan kategori lowongan, pratinjau berisi skor kesiapan kerja, tombol Daftar/Masuk terpisah, serta tautan ke halaman yang belum ada tidak dibangun karena berada di luar scope MVP atau bertentangan dengan larangan skor dan klaim tanpa dasar. Warna mengikuti token dokumentasi; ilustrasi hasil diberi label "Contoh".
- **Pemeriksaan aktual:** `npm run build` lulus; `npm run lint` lulus tanpa error; tidak ada warna hex di luar `src/index.css`. Tampilan di browser desktop dan lebar 375 px belum diperiksa.
- **Kendala:** logo PNG dari Figma masih berukuran besar (sekitar 340 KB dan 170 KB).
- **Tahap berikutnya:** pemeriksaan tampilan landing; AppShell, antarmuka login Google, dan lapisan data mode fixture sintetis.
