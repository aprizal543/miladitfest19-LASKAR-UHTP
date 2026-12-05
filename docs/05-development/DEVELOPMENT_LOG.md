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
- **Push checkpoint:** commit `3d6676bbd6e745d7d5345090195bc5c696458bd5` memuat aturan H1.1 dan sinkronisasi aman; sudah dipublikasikan pada `main`.
- **Sinkronisasi lanjutan:** sebelum H1.2, `origin/main` sudah memuat commit Khairul `c19e3a4` dan `7a2e134` untuk landing page serta development log. Commit tersebut dipertahankan tanpa perubahan source frontend oleh pekerjaan H1 ini.
- **Tahap berikutnya:** inventaris environment, pemasangan minimal agent skills backend/AI, dan pencatatan gerbang keputusan teknis.

## H1.2 — Inventaris environment dan agent skills

- **ID:** H1.2; **waktu:** 2026-12-05 11:10–11:16 WIB; **pengembang:** Aprizal dengan bantuan AI agent Codex; **modul:** environment, agent skills, dokumentasi keputusan.
- **Perubahan:** mencatat OS Windows 10.0.26300 x64, Git 2.45.2.windows.1, Python 3.12.7, uv 0.11.19, Node.js v22.22.2, npm 10.9.7, Codex CLI 0.163.0, serta storage kosong di drive kerja 20.400.754.688 byte. `psql` dan Skills CLI tidak tersedia. Sepuluh skill resmi backend/AI dipasang global pada revisi upstream tercatat; `test-driven-development`, `systematic-debugging`, dan `verification-before-completion` sudah tersedia global sehingga tidak diduplikasi. Inventaris, sumber, pin, lisensi, dan batas penggunaan skill dicatat terpisah. Tidak ada skill frontend dipasang untuk Khairul.
- **Rekonsiliasi teknis:** kandidat `gemini-3.5-flash-lite` dan SDK historis `google-genai==1.75.0` tetap rekomendasi verifikasi awal, bukan keputusan final. Panduan Gemini terpasang merekomendasikan SDK/model lebih baru; versi awal harus dipilih eksplisit setelah verifikasi dokumentasi, schema, terms, privasi, kuota/biaya dan consent. Tiga tugas LLM dipertahankan. API `0.3.0-rc.2` tidak berubah; persetujuan Product Owner tercatat, review Khairul dan joint freeze tetap pending.
- **Pemeriksaan aktual:** versi environment, branch `main`, repository root dan origin diperiksa. `origin/main` difetch dan workspace di-fast-forward ke commit Khairul `7a2e134` tanpa mengubah pekerjaan frontend. Direktori serta `SKILL.md` seluruh 10 pemasangan baru diperiksa; instruksi skill dibaca dan referensi keamanan FastAPI/Express yang relevan ditinjau. Sebanyak 31 berkas Markdown diperiksa untuk tautan relatif dan code fence; tidak ditemukan tautan rusak atau code fence tidak berpasangan. OpenAPI YAML berhasil diparse sebagai `0.3.0-rc.2` dengan enam path. Pencarian workflow aktif tidak menemukan instruksi branch/PR yang bertentangan atau rujukan multi-repository aktif. `git diff --check` lulus. Tidak ada script skill, Gemini API, OAuth, database, atau CV asli yang dijalankan/diakses.
- **Keterbatasan:** `psql` dan Skills CLI belum tersedia; revisi tiga skill global yang telah ada tidak diketahui. Lisensi `better-auth/skills` tidak dinyatakan dalam metadata/repository yang diperiksa sehingga file skill hanya berada lokal dan tidak dipublikasikan. Frontend Khairul tidak diubah atau diuji oleh pekerjaan ini.
- **Tahap berikutnya:** push checkpoint dokumentasi H1 ke `main`. H2 memulai verifikasi awal AI sintetis, autentikasi, dan database setelah keputusan akses, consent, serta environment terkait dipenuhi.

## FE1 - Scaffold frontend dan landing page

- **ID:** FE1; **waktu:** 2026-12-05 10.51-11.04 WIB; **pengembang:** Khairul dengan bantuan AI agent (Claude sebagai perencana dan reviewer, agy/Gemini sebagai pelaksana); **modul:** `frontend/`.
- **Perubahan:** scaffold Vite, React, TypeScript, Tailwind CSS v4, dan shadcn/ui (Radix, preset Nova) dengan komponen `button`, `card`, `badge`, `separator` (`31fb097`). Token Swiss Light Precision dari `DESIGN_SYSTEM.md`, font Plus Jakarta Sans, dan landing page enam section (header, hero, fitur, lima tahap, CTA akhir, footer) mengikuti desain Figma tim (`c19e3a4`). Tombol CTA sementara menuju `/analisis`.
- **Penyesuaian terhadap Figma:** bagian pencarian dan kategori lowongan, pratinjau berisi skor kesiapan kerja, tombol Daftar/Masuk terpisah, serta tautan ke halaman yang belum ada tidak dibangun karena berada di luar scope MVP atau bertentangan dengan larangan skor dan klaim tanpa dasar. Warna mengikuti token dokumentasi; ilustrasi hasil diberi label "Contoh".
- **Pemeriksaan aktual:** `npm run build` lulus; `npm run lint` lulus tanpa error; tidak ada warna hex di luar `src/index.css`. Tampilan di browser desktop dan lebar 375 px belum diperiksa.
- **Kendala:** logo PNG dari Figma masih berukuran besar (sekitar 340 KB dan 170 KB).
- **Tahap berikutnya:** pemeriksaan tampilan landing; AppShell, antarmuka login Google, dan lapisan data mode fixture sintetis.

## H2.1 — Fondasi layanan FastAPI

- **Waktu:** 2026-12-05 11:31 WIB; **pengembang:** Aprizal dengan AI agent Codex; **modul:** `backend/`.
- **Perubahan:** aplikasi FastAPI baru dengan konfigurasi origin terverifikasi, CORS terbatas, error envelope, request ID, larangan cache, endpoint publik `GET /health`, struktur modul, contoh environment tanpa rahasia, dan dependency yang dikunci oleh uv. Port lokal 8000 dan satu worker.
- **Pengujian aktual:** enam test Pytest lulus; Ruff check dan format lulus; `uv lock --check` lulus. Uvicorn berhasil berjalan dan request HTTP lokal `GET /health` mengembalikan 200, `{"status":"ok"}`, serta `Cache-Control: no-store`. Test awal menemukan handler 404 tidak menangkap exception Starlette dan satu pelanggaran format; keduanya diperbaiki. Dua peringatan deprecation berasal dari dependency terpasang.
- **Keterbatasan:** operasi bisnis, parsing, AI, database runtime, dan autentikasi belum diimplementasikan pada checkpoint ini. Kontrak API `0.3.0-rc.2` belum dibekukan bersama Khairul.
- **Tahap berikutnya:** H2.2 pemrosesan PDF/DOCX dan regression test privasi dengan fixture sintetis baru.

## H2.2 — Pemrosesan dokumen CV dan JD

- **Waktu:** 2026-12-05 11:41 WIB; **pengembang:** Aprizal dengan AI agent Codex; **modul:** `backend/app/parsers/`.
- **Perubahan:** parser teks PDF dan DOCX dari memori, validasi signature, batas upload 10 MiB, PDF 10 halaman, ekspansi DOCX 50 MiB, teks CV 50.000 karakter, JD 15.000 karakter, evidence ID deterministik, normalisasi, serta penyamaran email, nomor telepon dan URL profil. Tidak ada penyimpanan CV permanen atau endpoint publik baru.
- **Pengujian aktual:** 22 test backend lulus, termasuk PDF/DOCX sintetis, urutan paragraf/tabel, batas halaman/dekompresi/teks, dokumen rusak/terenkripsi/tanpa teks, cleanup tanpa file sementara, serta regresi rentang tahun dan redaksi kontak. Ruff check dan format lulus; `uv lock --check` lulus. Fixture awal salah menempatkan harapan tanda pisah tahun pada PDF dan DOCX; diperbaiki sebelum test final.
- **Keterbatasan:** redaksi kontak tidak menjamin anonimisasi menyeluruh; kualitas ekstraksi PDF kompleks dan dokumen pindai belum didukung OCR. Tidak ada data CV asli atau provider eksternal yang digunakan.
- **Tahap berikutnya:** H2.3 adapter dan tiga tugas AI dengan pengujian offline; live inference menunggu otorisasi terpisah.

## FE2 - AppShell dashboard, login mode fixture, dan deploy Vercel

- **ID:** FE2; **waktu:** 2026-12-05 11.22-11.45 WIB; **pengembang:** Khairul dengan bantuan AI agent (Claude sebagai perencana dan reviewer, agy/Gemini sebagai pelaksana); **modul:** `frontend/`.
- **Perubahan:** dependensi `@tanstack/react-query` 5.108.4 dan `better-auth` 1.7.29 (versi pasti), komponen shadcn `sidebar`, `avatar`, `dropdown-menu`, `alert-dialog`, `alert`, `.env.example`, dan `vercel.json` untuk rewrite SPA (`f3a8a87`). Halaman `/analisis` (`d57ef7e`): layar login Google, sidebar lima tahap yang bisa diciutkan, header dengan status sesi dan tombol Akhiri sesi, menu akun (Keluar, Hapus akun) dengan dialog konfirmasi, stepper lima tahap, panel Privasi & Data, dan panel tahap berupa kerangka. Proxy dev `/api/auth` ke `:3001` dan `/api/v1` ke `:8000`.
- **Mode fixture:** `VITE_USE_FIXTURES=true` memakai pengguna sintetis dan banner "Data contoh sintetis"; `/analisis?state=<SessionState>` menampilkan posisi tahap untuk pemeriksaan tampilan. Login asli memakai Better Auth (`signIn.social` Google) dan aktif setelah `auth-service/` berjalan.
- **Ditunda:** tipe dari `openapi-contract.yaml`, client API, JWT di memory, dan query sesi menunggu persetujuan kontrak `0.3.0-rc.2` tercatat di `DECISION_LOG.md` (sesuai `FRONTEND_HANDOFF.md`).
- **Deploy:** https://fixkarier-laskar-uhtp.vercel.app (Vercel, mode fixture, deploy manual dari `frontend/`).
- **Pemeriksaan aktual:** `npm run build` dan `npm run lint` lulus; tidak ada warna hex di luar `src/index.css`, tidak ada `localStorage`/`sessionStorage`; `/`, `/analisis`, dan `/analisis?state=analysis_ready` di URL deploy mengembalikan 200. Tampilan desktop dan 375 px belum diperiksa manusia.
- **Kendala:** instruksi `git fetch` di `frontend/AGENTS.md` menghentikan agent pelaksana karena tidak diizinkan di lingkungan agent; sinkronisasi git dikerjakan perencana.
- **Tahap berikutnya:** pemeriksaan tampilan; lapisan data (tipe kontrak, client API, TanStack Query) setelah kontrak disetujui; panel Unggah CV dan persetujuan.

## FE3 - Lapisan data frontend dan landing design system v1.0

- **ID:** FE3; **waktu:** 2026-12-05 11.55-12.15 WIB; **pengembang:** Khairul dengan bantuan AI agent (Claude sebagai perencana dan reviewer, agy/Gemini sebagai pelaksana); **modul:** `frontend/`.
- **Perubahan:** `src/api/schema.d.ts` di-generate dari `openapi-contract.yaml` `0.3.0-rc.2` (disetujui Khairul; pencatatan joint freeze oleh Aprizal menyusul), client API dengan JWT hanya di memori, hook sesi untuk enam operasi dengan `ETag`/`If-Match` dan polling analisis, fixture sintetis `SessionView` lengkap, label status bukti, `StatusBadge`, dan `SectionCard` (`c749424`). Landing dan token warna mengikuti design system v1.0 tim: hijau hutan, sage, kuning aksen, latar krem, font tetap Plus Jakarta Sans (`da30670`).
- **Penyesuaian terhadap mockup:** section rekomendasi kursus dengan kolom cari, kartu progres 35%, foto orang, tombol Daftar, kolom footer template, newsletter, dan ikon sosial tidak dibangun (di luar scope MVP atau data karangan). Tombol di pita CTA memakai kuning karena teks putih di atas teal tidak memenuhi kontras; abu teks digelapkan menjadi `#5F6F6B` untuk kontras AA.
- **Deploy:** https://fixkarier-laskar-uhtp.vercel.app (mode fixture).
- **Pemeriksaan aktual:** `npm run build` dan `npm run lint` lulus; tidak ada hex di komponen, `localStorage`, atau `sessionStorage` selain `session_id`; URL deploy mengembalikan 200 dan CSS memuat token baru. Tampilan desktop dan 375 px belum diperiksa manusia.
- **Kendala:** warna di `docs/04-design/DESIGN_SYSTEM.md` masih palet lama dan perlu diperbarui bersama.
- **Tahap berikutnya:** panel Unggah CV dan persetujuan, Konfirmasi Informasi, Tentukan Target Karier.

## H2.3 — Adapter dan tiga tugas AI (offline)

- **Waktu:** 2026-12-05 11:58 WIB; **pengembang:** Aprizal dengan AI agent Codex; **modul:** `backend/app/ai/`.
- **Perubahan:** satu adapter async Gemini dengan transport yang dapat dimock, timeout 30 detik, satu percobaan, konfigurasi model kandidat `gemini-3.5-flash-lite`, dan diagnostik terbatas tanpa isi dokumen. SDK resmi `google-genai==1.75.0` dikunci. Tugas CV, JD, dan pemetaan bukti memakai schema provider dangkal terpisah dari validasi Pydantic ketat. Python memeriksa ID bukti, kutipan, duplikasi fakta, grup OR, referensi fakta, dan angka baru dalam saran; pemetaan tetap `uncertain` karena kecocokan semantik belum terbukti. Evaluator TP/FP/FN dan precision/recall/F1 tersedia untuk ground truth yang ditetapkan sebelumnya.
- **Pengujian aktual:** 39 test backend lulus, termasuk 17 test AI offline; Ruff check/format dan `uv lock --check` lulus. Tiga schema berhasil dibuat oleh SDK secara offline. Model tercatat sebagai stable dalam dokumentasi resmi yang diperiksa. Jumlah inferensi Gemini live: 0. Tidak ada metrik kualitas model terukur dari mock; skor evaluator unit test bukan skor model.
- **Keterbatasan:** penerimaan schema oleh provider live, kualitas model untuk ketiga tugas, token/latency aktual, terms dan consent data pengguna masih pending. Saran model belum boleh ditampilkan sebagai klaim terverifikasi. Persetujuan model/Free Tier/anggaran tiga request diminta terpisah dan belum diterima saat checkpoint ini.
- **Tahap berikutnya:** H2.4 fondasi skema PostgreSQL dan migrasi offline; lakukan verifikasi provider hanya setelah otorisasi eksplisit yang sah.

## H2.4 — Fondasi PostgreSQL dan Neon

- **Waktu:** 2026-12-05 13:20 WIB; **pengembang:** Aprizal dengan AI agent Codex; **modul:** `backend/app/db/`, Alembic, konfigurasi environment.
- **Perubahan:** keputusan Neon Free project `FixKarier-Hackathon`, AWS Singapore, database `neondb`, dan branch `production`/`development`/`testing` dicatat sebagai D-025 sesuai instruksi Product Owner. Ditambahkan model lima tabel katalog permanen pada schema `career`, foreign key RESTRICT, uniqueness case-insensitive, provenance/verification, status permission/availability, batas metadata harga/durasi, indeks query, dan migrasi awal Alembic. Runtime menggunakan `DATABASE_URL` pooled; migrasi memakai `DATABASE_URL_DIRECT`, TLS wajib, dan `DATABASE_TARGET` eksplisit `development`/`testing`. Tidak ada tabel CV, JD, atau riwayat analisis.
- **Pengujian aktual:** 47 test Pytest lulus (delapan test DB metadata/config, tanpa koneksi PostgreSQL); Ruff check/format dan `uv lock --check` lulus; `alembic history --verbose` mengenali revisi awal. Dua peringatan deprecation dependency tetap muncul pada pytest.
- **Status runtime:** belum ada connection string lokal atau bukti branch yang diverifikasi. Tidak ada koneksi, migration upgrade/downgrade, atau perubahan pada branch Neon mana pun; khususnya `production` tidak diakses. Pengujian PostgreSQL aktual masih pending.
- **Tahap berikutnya:** H2.5 auth-service Better Auth/Google dan validasi JWT/JWKS dengan pengujian lokal; runtime PostgreSQL menunggu URL branch development/testing yang telah diverifikasi.

## H2.5 — Fondasi Better Auth dan verifikasi sesi

- Waktu: 5 Desember 2026, 13.56 WIB.
- Pengembang: Aprizal (dibantu Codex).
- Modul: `auth-service/`, `backend/app/auth/`, konfigurasi, dan dokumentasi arsitektur.
- Perubahan: menambahkan konfigurasi Better Auth Google-only dengan PostgreSQL schema `auth`, JWT EdDSA berumur lima menit, JWKS, pemeriksaan sesi aktif pada setiap request, endpoint internal bertanda shared-secret, serta callback revokasi fail-closed. Migrasi auth mewajibkan target `development` atau `testing`; contoh environment tidak memuat credential.
- Pengujian: backend `uv run pytest -q` lulus (58); Ruff check dan format, `uv lock --check`, serta render Alembic offline lulus. `npm.cmd run build` lulus; `npm.cmd test` lulus (14). GET `/health` FastAPI merespons 200. Belum ada koneksi PostgreSQL, Google OAuth, atau interoperabilitas JWT/JWKS live.
- Kendala: credential pemilik dan branch Neon nonproduction belum diverifikasi.
- Tahap berikutnya: sinkronkan `main` dengan perubahan terbaru Khairul, lalu verifikasi checkpoint remote.

## FE4 - Login dua panel, tema dashboard, dan panel lima tahap analisis

- **ID:** FE4; **waktu:** 2026-12-05 13.55-14.22 WIB; **pengembang:** Khairul dengan bantuan AI agent (Claude sebagai perencana dan reviewer, agy/Gemini sebagai pelaksana, tiga run paralel untuk panel); **modul:** `frontend/`.
- **Perubahan:** halaman masuk menjadi kartu dua panel dengan shape dekoratif, lengkung S, dan satu tombol "Masuk dengan Google"; dashboard memakai latar krem, menu aktif hijau muda, kartu putih bershadow, dan stepper bulatan 01-05 seperti section Cara Kerja (`d33ec8f`). Panel tahap 1-5: unggah CV dengan validasi format/ukuran dan persetujuan wajib, konfirmasi fakta CV (tambah, ubah, hapus), target karier, analisis keterampilan (ringkasan status bukti, tabel kesenjangan dengan versi kartu di HP, prioritas, saran CV), dan rekomendasi kursus dengan dialog kebutuhan belajar serta preferensi; komponen shadcn baru tanpa paket npm baru (`922b922`); ukuran tombol dialog diseragamkan (`76520a7`).
- **Deploy:** https://fixkarier-laskar-uhtp.vercel.app (mode fixture, versi `76520a7`).
- **Pemeriksaan aktual:** `npm run build` dan `npm run lint` lulus; tidak ada hex di komponen, em dash, en dash, atau `<select>` native; `package.json` tidak berubah; URL deploy mengembalikan 200 dan bundle memuat teks panel baru. Dialog rekomendasi dicek di layar oleh Khairul (ukuran tombol diperbaiki); alur penuh desktop dan 375 px belum diperiksa manusia.
- **Kendala:** hook sesi tidak menyimpan deskripsi lowongan dan metadata file CV, sehingga dialog "Lihat deskripsi lowongan" dan nama file CV tidak ditampilkan; nilai tingkat `intermediate`/`advanced` masih asumsi sampai katalog backend tersedia.
- **Tahap berikutnya:** integrasi dengan backend dan auth-service (proxy `/api/*`, login Better Auth asli, `VITE_USE_FIXTURES=false`).

## H2.7 — Verifikasi runtime, perbaikan konfigurasi, dan penutupan fondasi

- **Waktu:** 5 Desember 2026, 15.25 WIB; **pengembang:** Aprizal dengan AI agent Codex; **modul:** backend, auth-service, dokumentasi API.
- **Perbaikan:** `Settings` kini mengenali `DATABASE_TARGET` dan `GEMINI_API_KEY` sebagai secret; Gemini dan Alembic memakai Settings. Migrasi career dan Better Auth memilih URL direct sesuai target `development` atau `testing`, mewajibkan TLS dan menolak endpoint development/testing yang tidak cocok. Migrasi auth tidak lagi selalu memakai URL development.
- **Neon aktual:** testing dan development berhasil dikoneksikan tanpa menyentuh production. Migrasi career `20261205_01` dan migrasi Better Auth berhasil pada kedua branch; upgrade/downgrade/upgrade career berhasil di testing. Pada testing, lima tabel katalog memiliki tipe data, foreign key `RESTRICT`, unique/check constraints, dan index sesuai model. Pengujian sintetis menolak duplikasi unik, foreign key dan check constraint; transaksinya di-rollback. Schema `auth` berisi `user`, `session`, `account`, `verification`, dan `jwks`, terpisah dari `career`; tidak ada nilai token provider non-null.
- **Temuan pooled Neon:** koneksi pooled Better Auth semula gagal dengan PostgreSQL `08P01` karena Neon menolak startup option `search_path`. Parameter tersebut dihapus; Better Auth kini menggunakan `database.schemaName: "auth"` dan migrasi direct. Setelah perbaikan, Better Auth berjalan pada pooled development; `/health`, `/api/auth/get-session`, dan `/api/auth/jwks` masing-masing merespons 200, dengan satu JWK publik.
- **Verifikasi lokal dan test:** FastAPI Uvicorn `GET /health` merespons 200 dengan `Cache-Control: no-store`. Pytest 68 lulus; Ruff check/format dan `uv lock --check` lulus. Auth service 22 test lulus dan TypeScript build lulus. OpenAPI YAML `0.3.0-rc.2` berhasil diparse dengan enam path. Build/test memakai data sintetis; dua peringatan deprecation berasal dari dependency.
- **Kontrak:** versi `0.3.0-rc.2` dibekukan bersama berdasarkan persetujuan Product Owner 3 Desember dan persetujuan Khairul yang sudah dicatat pada FE3; riwayat tidak menunjukkan perubahan semantik setelah persetujuan. Tidak ada persetujuan baru yang dibuat atas nama Khairul.
- **Belum terverifikasi:** login Google interaktif pemilik, token JWT yang diterbitkan dari sesi Google dan interoperabilitas aktif-session FastAPI. Gemini live inference berjumlah 0; `GEMINI_API_KEY` lokal belum tersedia dan otorisasi model/biaya tiga request belum dikonfirmasi. Variabel `DATABASE_TARGET` backend/auth dan `TEST_DATABASE_URL` auth-service belum tersedia di file lokal masing-masing; migrasi testing auth memakai injeksi sementara dari konfigurasi testing lokal tanpa mencetak nilainya.
- **Tahap berikutnya:** pemilik mengisi variable yang masih kosong, melakukan login Google secara interaktif, lalu memberikan konfirmasi Free Tier/anggaran Gemini jika menghendaki live inference. Pengembangan H3 yang tidak bergantung pada verifikasi tersebut dapat dilanjutkan.

## H3.1 — Sesi analisis sementara

- **Waktu:** 5 Desember 2026, 16.00 WIB; **pengembang:** Aprizal dengan AI agent Codex; **modul:** `backend/app/services/`, `backend/app/api/`, dan revocation auth.
- **Perubahan:** menambahkan store sesi in-memory dengan pengikatan `user_id` dan `auth_session_id`, expiry efektif 60 menit/4 jam, revision monotonik, ETag kuat opak yang berganti pada GET/mutasi, pemeriksaan `If-Match` atomik, deletion, cleanup saat akses, dan penghapusan sesi pada callback revocation sesi/pengguna. Tiga operasi sesi (`POST`, `GET`, `DELETE`) dilindungi dependency JWT dan mengembalikan error envelope kontrak.
- **Pengujian aktual:** Pytest backend 76 lulus, 0 gagal, 0 dilewati; Ruff check dan format lulus; `uv lock --check` lulus. Test mencakup expiry absolut/inaktivitas, isolasi pemilik dan `sid`, stale mutation tanpa refresh expiry, mutasi bersaing dengan ETag yang sama, auth wajib, header ETag, dan deletion. Dua peringatan deprecation berasal dari dependency Starlette/OpenTelemetry.
- **Keterbatasan:** API CV, analysis, dan recommendations belum tersedia. Test memakai principal sintetis melalui dependency override; JWT/JWKS live dan OAuth belum diverifikasi. Gemini live inference tetap 0. Penyimpanan in-memory memerlukan satu worker dan sesi hilang saat proses restart.
- **Tahap berikutnya:** H3.2 CV upload dan konfirmasi fakta dengan validasi consent sebelum pemrosesan, lalu H3.3 analysis orchestration.

## H3.2–H3.3 — Unggah CV, konfirmasi, dan analisis lowongan

- **Waktu:** 5 Desember 2026, 16.56 WIB; **pengembang:** Aprizal dengan AI agent Codex; **modul:** `backend/app/api/`, `backend/app/services/`, `backend/app/ai/`.
- **Perubahan:** mengimplementasikan `PUT /api/v1/sessions/{session_id}/cv` untuk unggah PDF/DOCX serta konfirmasi profil; `POST /api/v1/sessions/{session_id}/analysis` untuk memulai analisis asinkron. Validasi consent berjalan sebelum pembacaan file dan pemanggilan AI. Kebijakan provider tetap tertutup secara default. Koreksi fakta pengguna menjadi `user_provided` tanpa atribusi evidence CV. Analisis menjalankan ekstraksi JD dan pemetaan evidence, lalu hanya memublikasikan hasil jika sesi, revisi input, dan analysis ID masih aktif.
- **Pengujian aktual:** suite backend gabungan H3/H4 lulus 93 test, tanpa gagal atau dilewati. Alur sintetis memeriksa unggah, konfirmasi, polling hasil analisis, tiga tugas AI melalui adapter test, rekomendasi, dan penghapusan sesi. Test memastikan persetujuan ditolak tanpa mutasi sesi. Gemini live inference: 0.
- **Keterbatasan:** pengiriman CV ke provider tetap diblokir sampai kebijakan provider dan persetujuan pemrosesan diverifikasi. Kegagalan analisis disimpan sebagai kode internal dan sesi kembali ke `awaiting_target`; kontrak beku tidak menyediakan state/error DTO khusus untuk menampilkan penyebab tersebut.
- **Tahap berikutnya:** normalisasi skill, klasifikasi bukti, prioritas, konfirmasi kebutuhan belajar, dan rekomendasi deterministik.

## H4.1–H4.5 — Analisis bukti, kebutuhan belajar, dan rekomendasi

- **Waktu:** 5 Desember 2026, 16.56 WIB; **pengembang:** Aprizal dengan AI agent Codex; **modul:** `backend/app/domain/`, `backend/app/repositories/`, `backend/app/api/recommendations.py`.
- **Perubahan:** menambahkan normalisasi hanya untuk canonical skill dan alias terverifikasi, klasifikasi evidence konservatif (`supported`, `insufficient`, `not_found`, `uncertain`), perlindungan terhadap kutipan sumber negatif, prioritas deterministik, learning need ID stabil per revisi analisis, serta empat keputusan pengguna. Keputusan `already_mastered` mengarahkan prioritas ke `improve_cv`. Pemeringkatan kursus menerapkan hard filter dan bobot kontrak, termasuk alternatif OR, tanpa menampilkan skor internal. Katalog runtime hanya membaca record yang terverifikasi, diizinkan, aktif, belum kedaluwarsa, dan memiliki mapping skill yang ditinjau.
- **Katalog aktual:** pada Neon testing, pembacaan aman menghasilkan 0 canonical skills aktif, 0 alias terverifikasi, dan 0 kursus permitted yang eligible. Tidak ada seeding atau perubahan database. Katalog siap direkomendasikan: tidak; response yang benar adalah `catalog_unavailable`. Pengujian menggunakan 4 fixture kursus sintetis dasar (1 alur end-to-end dan 3 fixture pemeringkatan), terpisah dari katalog runtime.
- **Pengujian aktual:** 93 test backend lulus (0 gagal, 0 dilewati); Ruff check/format serta `uv lock --check` lulus. Auth service: 22 test lulus dan TypeScript build lulus. Runtime FastAPI satu worker: `GET /health` HTTP 200; pembuatan sesi tanpa JWT HTTP 401. Dua peringatan deprecation berasal dari dependency FastAPI/Starlette.
- **Keterbatasan:** Google OAuth interaktif dan interoperabilitas JWT dari sesi Google belum diuji live. Gemini live inference tetap 0; metrik model tidak tersedia. Katalog production belum berisi record eligible. Tidak ada perubahan pada OpenAPI `0.3.0-rc.2`.
- **Tahap berikutnya:** H5 integrasi frontend Khairul menggunakan enam operasi business API, JWT Better Auth, ETag/If-Match, polling analisis, serta penanganan konflik, expiry, kegagalan provider, dan katalog kosong.

## H3/H4 — Handoff API untuk integrasi frontend

- **Waktu:** 5 Desember 2026, 16.58 WIB; **pengembang:** Aprizal dengan AI agent Codex; **modul:** `backend/`, koordinasi dengan `frontend/`.
- **Checkpoint backend:** `8b7296e5c0746edd453c2cf4e6c996688728a6c4` — [lihat commit di GitHub](https://github.com/aprizal543/miladitfest19-LASKAR-UHTP/commit/8b7296e5c0746edd453c2cf4e6c996688728a6c4). Push ke `main` berhasil dan SHA remote sama.
- **Endpoint siap untuk integrasi berbasis fixture/test:** `POST /api/v1/sessions` (201), `GET /api/v1/sessions/{session_id}` (200), `DELETE /api/v1/sessions/{session_id}` (204), `PUT /api/v1/sessions/{session_id}/cv` (200; multipart unggah atau JSON konfirmasi), `POST /api/v1/sessions/{session_id}/analysis` (202), dan `POST /api/v1/sessions/{session_id}/recommendations` (200). Seluruh operasi bisnis memerlukan JWT FixKarier dan pemeriksaan sesi aktif. Semua mutasi setelah pembuatan wajib memakai ETag terbaru pada `If-Match`; konflik mengembalikan 412 `revision_conflict`. Poll analisis melalui GET sesi.
- **Penanganan frontend:** antisipasi 401 untuk JWT/sesi autentikasi tidak valid, 404 untuk sesi yang kedaluwarsa/dihapus/tidak dimiliki, 412 untuk ETag usang, 422 untuk input atau ID learning need tidak valid, 502/503 untuk keluaran AI atau kebijakan provider, serta state `catalog_unavailable` ketika katalog eligible kosong. Ambil ETag baru dari response/GET sebelum mutasi berikutnya.
- **Batas runtime saat handoff:** adapter provider nyata tertutup secara default sampai gerbang privasi dan otorisasi diselesaikan; uji end-to-end memakai provider tiruan dan satu kursus sintetis. Katalog Neon testing terbaca kosong (0 skill kanonis aktif, 0 alias terverifikasi, 0 kursus eligible). OAuth Google dan interoperabilitas JWT live belum diuji. Kontrak tunggal tetap `0.3.0-rc.2`; tidak ada perubahan route atau DTO.
- **Tahap berikutnya:** Khairul dapat menghubungkan enam operasi sesuai `openapi-contract.yaml`; H5 melanjutkan integrasi auth/API, polling, konflik revisi, expiry, state provider, dan empty catalog.

## H4.4 — Seed awal taxonomy skill untuk development

- **Waktu:** 5 Desember 2026, 17.02 WIB; **pengembang:** Aprizal dengan AI agent Codex; **modul:** `backend/app/db/seed_taxonomy.py`, repository katalog.
- **Perubahan:** menambahkan seed idempoten untuk 12 skill kanonis lintas frontend, backend, database, dan analitik serta 4 alias yang ditinjau dari daftar requirement H4. Seed menolak target selain `development`, memvalidasi konfigurasi cabang Neon, dan gagal jika record lama bertentangan.
- **Verifikasi aktual:** pada branch development, seed pertama menambahkan 12 skill dan 4 alias; pengulangan menambahkan 0 record. Pembacaan setelah seed menghasilkan 12 skill kanonis aktif, 4 alias terverifikasi, dan 0 kursus permitted yang eligible. Branch testing tetap tidak diubah; production tidak diakses.
- **Checkpoint:** `faf28161fd468c2d19558b7a889ed612c5e2b316` — [lihat commit di GitHub](https://github.com/aprizal543/miladitfest19-LASKAR-UHTP/commit/faf28161fd468c2d19558b7a889ed612c5e2b316). Push ke `main` berhasil dan SHA remote sama.
- **Keterbatasan:** `DATABASE_TARGET` belum ditetapkan pada environment lokal proses aplikasi, sehingga pembacaan taxonomy oleh runtime memerlukan konfigurasi target development yang eksplisit. Katalog kursus tetap kosong dan recommendation API mengembalikan `catalog_unavailable`.
- **Tahap berikutnya:** validasi penuh H3/H4, lalu H5 integrasi API dengan frontend Khairul dan penyedia autentikasi.

## H4.5 — Verifikasi filter preferensi wajib

- **Waktu:** 5 Desember 2026, 17.05 WIB; **pengembang:** Aprizal dengan AI agent Codex; **modul:** `backend/tests/test_career_domain.py`.
- **Perubahan:** menambahkan regresi untuk memastikan preferensi wajib bahasa, durasi, dan tingkat menolak metadata yang tidak diketahui maupun yang tidak cocok. Nilai anggaran maksimum tetap diuji sebagai hard filter; ranking tetap deterministic dan tidak mengirim nilai skor ke DTO.
- **Pengujian aktual:** seluruh suite backend lulus 98 test, 0 gagal, 0 dilewati; Ruff check/format dan `uv lock --check` lulus. Dua peringatan deprecation berasal dari dependency.
- **Keterbatasan:** database kursus eligible masih kosong; pengujian memakai fixture sintetis. Tidak ada inferensi Gemini atau OAuth live.
- **Tahap berikutnya:** H5 integrasi frontend pada kontrak API yang sama.

## H4.1 — Normalisasi alias pada kebutuhan belajar

- **Waktu:** 5 Desember 2026, 17.07 WIB; **pengembang:** Aprizal dengan AI agent Codex; **modul:** `backend/app/domain/career.py`, `backend/app/services/analysis.py`.
- **Perubahan:** kebutuhan belajar kini memakai nama skill kanonis untuk alias yang telah diverifikasi, sambil mempertahankan teks persyaratan asli dan mencatat alias/provenance pada rationale. Ini memastikan kebutuhan “Postgres” cocok dengan mapping kursus “PostgreSQL” tanpa menambah kesetaraan yang belum ditinjau.
- **Pengujian aktual:** 99 test backend lulus, 0 gagal, 0 dilewati; test baru memastikan alias terverifikasi cocok ke kursus kanonis. Ruff check/format dan `uv lock --check` lulus.
- **Keterbatasan:** operasi production tetap belum memiliki katalog kursus permitted; metrik live AI dan login OAuth tidak tersedia.
- **Tahap berikutnya:** H5 integrasi frontend serta konfigurasi eksplisit target development untuk runtime lokal.

## FE5 - Kesiapan integrasi, bahasa alur analisis, dan perapian landing

- **ID:** FE5; **waktu:** 2026-12-05 16.40-17.25 WIB; **pengembang:** Khairul dengan bantuan AI agent (Claude); **modul:** `frontend/`.
- **Perubahan:** `callbackURL` login Google dibuat absolut supaya redirect setelah callback auth-service kembali ke frontend (`c5715f3`); landing tanpa label "Contoh", badge pembuka, dan ikon tas, garis alur berhenti di langkah 01 dan 05 (`2c3dde5`); bahasa alur analisis diperjelas setelah masukan mentor: tahap 2 "Periksa Isi CV", tahap 5 "Rekomendasi Belajar", istilah "fakta" menjadi "poin", tombol tahap 4 menyebut tujuannya, kata "konfirmasi" dikurangi (`dfb0605`); input tahap 3 menjadi "Posisi yang ingin kamu lamar" dan "Persyaratan lowongan" dengan contoh isian, teks persetujuan dipersingkat tanpa nama model tetapi tetap menyebut Google dan OpenAI sesuai API_CONTRACT, tombol aksi kartu hijau dan seragam, filter rekomendasi menjadi daftar teks (`2968863`, `1c07a68`); setelah mutasi gagal state sesi selalu dimuat ulang tanpa kirim ulang otomatis (`7ad9348`).
- **Deploy:** https://fixkarier-laskar-uhtp.vercel.app (mode fixture, versi `1c07a68`).
- **Pemeriksaan aktual:** `npm run build` dan `npm run lint` lulus; bundle production memuat teks baru. Path, method, `If-Match`, field multipart (`consent`, `file`), dan body enam operasi frontend cocok dengan handler backend H3/H4. Tampilan desktop dan 375 px belum diperiksa manusia.
- **Kendala:** `/analisis` mode asli belum bisa diuji: gerbang AI backend masih tertutup (`ai_processing_policy_verified = False`), katalog testing kosong, login Google live belum diuji, dan URL deploy backend/auth-service belum ada (proxy `/api/*` di `vercel.json` belum dipasang). Beberapa kode error backend belum sama dengan tabel kontrak (`unsupported_media`, `invalid_document`, `ai_provider_unavailable`, `provider_policy_unverified` dibanding `unsupported_document`, `document_unreadable`, `ai_unavailable`) dan pesannya masih generik; perlu diselaraskan bersama Aprizal.
- **Tahap berikutnya:** uji lokal tiga layanan (frontend 5173, auth-service 3001, backend 8000) dengan `VITE_USE_FIXTURES=false` setelah gerbang AI dibuka, lalu proxy Vercel setelah URL deploy tersedia.

## H5–H6 — Verifikasi runtime, katalog development, dan hardening keamanan

- **Waktu:** 5 Desember 2026, 18.07 WIB; **pengembang:** Aprizal dengan AI agent Codex; **modul:** backend, auth-service, katalog dan integrasi lokal.
- **Baseline:** checkpoint backend `c3e52b9` sudah termasuk riwayat; empat commit frontend Khairul pada remote disinkronkan aman sampai `9d0298f`. Seluruh perubahan Khairul dipertahankan dan source `frontend/` tidak diubah.
- **Hardening:** refresh JWKS dengan `kid` tidak dikenal dibatasi cooldown dan concurrent refresh disatukan; kegagalan JWKS berulang dibatasi. Revocation sekarang memasang fence atomik di session store sehingga request autentikasi yang sudah berjalan tidak dapat membuat atau mengubah sesi setelah logout. Ditambahkan batas 500 sesi per proses, 3 sesi per pengguna, maksimal 2 operasi AI bersamaan, rate limit per pengguna untuk pembuatan sesi/unggah/analisis/rekomendasi, serta rate limit sign-in dan callback Google berdasarkan peer socket tanpa mempercayai `X-Forwarded-For`.
- **Katalog:** ditambahkan seed idempoten di `backend/app/db/seed_saylor_catalog.py`. Sumber resmi Saylor: [CS105](https://learn.saylor.org/course/cs105), [PRDV401](https://learn.saylor.org/course/prdv401), [CS403](https://learn.saylor.org/course/cs403), [PRDV004](https://learn.saylor.org/course/prdv004), dan [informasi lisensi](https://www.saylor.org/LicensingInformation). Metadata minimum disertai atribusi dan tautan; materi pihak ketiga tidak disalin. Seed pertama di Neon development menambah 4 kursus; seed ulang menambah 0. Pembacaan berikutnya: 12 skill kanonis, 4 alias, 4 kursus eligible, katalog tersedia. Ranking nyata dengan kebutuhan Python dan anggaran maksimum nol menghasilkan kursus Python. Empat kursus sintetis test tetap terpisah dari katalog runtime. Neon testing tetap 0 skill, 0 alias, 0 kursus; production tidak diakses.
- **Runtime dan browser:** FastAPI `/health` 200; Better Auth `/health` 200 dan JWKS endpoint 200; unauthenticated `POST /api/v1/sessions` 401 `invalid_token`; preflight CORS dari `http://localhost:5173` 200 dengan origin dan header sesuai. Build/lint frontend dilakukan tanpa mengubah source; landing dan halaman login terbuka di browser. Google OAuth live belum selesai; endpoint token tanpa sesi aktif menghasilkan 401. Login interaktif tetap menunggu pemilik.
- **Integrasi kontrak:** menyesuaikan kode error backend CV dan AI dengan kode pada API contract: `unsupported_document`, `document_unreadable`, dan `ai_unavailable`. Kontrak OpenAPI dan HTTP semantics tidak diubah.
- **Pengujian final aktual:** backend 111 PASS, 0 FAIL, 0 SKIP; Ruff check/format dan `uv lock --check` PASS. Auth-service 23 PASS, 0 FAIL, 0 SKIP; TypeScript build PASS. Frontend build/lint PASS; build menghasilkan peringatan ukuran bundle, dan audit npm auth-service serta frontend menemukan 0 kerentanan. `pip-audit --local` menemukan 0 kerentanan. Dua warning Python adalah deprecation dari dependency.
- **Gemini:** SDK lokal `google-genai==1.75.0`; model tetap `gemini-3.5-flash-lite`. Pemeriksaan aman mendapati `GEMINI_API_KEY` belum tersedia, sehingga inference live berjumlah 0. Tidak ada retry, fallback, billing, atau data CV pengguna asli. Fixture sintetis/offline tetap menjadi cakupan test.
- **Keterbatasan:** Google OAuth, JWT dari sesi Google, active-session interoperability, logout live, dan pembersihan sesi melalui logout belum terbukti. Pemeriksaan aman memastikan `GEMINI_API_KEY` belum tersedia; inference live 0 dari batas tiga request yang diotorisasi. Katalog empat kursus hanya untuk development; kebijakan pemrosesan CV pengguna asli tetap fail-closed. Browser E2E penuh dengan akun pemilik belum dijalankan. Dependency audit tidak menemukan kerentanan pada environment saat pemeriksaan; hasil ini tidak menggantikan pemantauan advisori berikutnya.
- **Checkpoint:** `7dcca12530bdbcf3130058eb797f332d09159983` — [lihat commit di GitHub](https://github.com/aprizal543/miladitfest19-LASKAR-UHTP/commit/7dcca12530bdbcf3130058eb797f332d09159983). Push ke `main` berhasil; HEAD lokal dan `origin/main` sama.
- **Tahap berikutnya:** selesaikan login Google interaktif, inference sintetis yang telah diotorisasi bila key lokal tersedia, jalankan quality gate final, lalu lanjutkan H5 integrasi frontend dan H6 regresi keamanan.
