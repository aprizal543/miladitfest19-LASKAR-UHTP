# Inventaris Agent Skills Backend dan AI

Daftar ini mencatat skill yang tersedia untuk pekerjaan Aprizal pada backend, AI, API, database, authentication, security, dan verifikasi. Dokumentasi proyek dan keputusan Product Owner mengungguli panduan generik skill. Skill ini tidak mengubah scope atau kontrak FixKarier.

Skill baru dipasang secara global melalui installer resmi Codex ke `$CODEX_HOME/skills` (lokasi aktual berada di luar workspace). Tidak ada paket skill, supporting script, symlink, atau konfigurasi home yang ditambahkan ke repository publik. Instalasi dipatok pada commit upstream berikut.

| Skill | Sumber dan revisi | Lisensi sumber | Status / kegunaan |
|---|---|---|---|
| `gemini-api-dev` | `google-gemini/gemini-skills`, `74ef0a6020769b4ed583c8093179850a16ab9f2a`, `skills/gemini-api-dev` | Apache-2.0 | Dipasang global; integrasi Gemini dan structured output. Rekomendasi SDK/model terbaru skill tidak otomatis menggantikan keputusan proyek. |
| `prompt-engineering-patterns` | `wshobson/agents`, `e66c24f24d475dff3d34cc3042038b4003ced44e`, `plugins/llm-application-dev/skills/prompt-engineering-patterns` | MIT | Dipasang global; rancangan prompt. Contoh LangChain dalam paket tidak boleh diikuti karena LangChain di luar scope. |
| `llm-evaluation` | `wshobson/agents`, `e66c24f24d475dff3d34cc3042038b4003ced44e`, `plugins/llm-application-dev/skills/llm-evaluation` | MIT | Dipasang global; evaluasi berbasis fixture dan metrik. Rekomendasi RAG tidak berlaku pada proyek ini. |
| `fastapi` | `fastapi/fastapi`, `0ff563d328525a8e963d2ecc50e0e63ad737af06`, `fastapi/.agents/skills/fastapi` | MIT | Dipasang global; implementasi FastAPI. FastAPI Cloud, SQLModel, observability, atau infrastruktur lain tidak disetujui hanya karena dicontohkan skill. |
| `openapi-spec-generation` | `wshobson/agents`, `e66c24f24d475dff3d34cc3042038b4003ced44e`, `plugins/documentation-generation/skills/openapi-spec-generation` | MIT | Dipasang global; perubahan kontrak hanya setelah persetujuan bersama dan sinkronisasi prose/YAML. |
| `python-testing-patterns` | `wshobson/agents`, `e66c24f24d475dff3d34cc3042038b4003ced44e`, `plugins/python-development/skills/python-testing-patterns` | MIT | Dipasang global; pola pengujian Python. |
| `postgresql-table-design` | `wshobson/agents`, `e66c24f24d475dff3d34cc3042038b4003ced44e`, `plugins/database-design/skills/postgresql-table-design` | MIT | Dipasang global; desain tabel. Tetap patuhi pemisahan schema `auth` dan `career` serta larangan retensi CV/hasil. |
| `create-auth` | `better-auth/skills`, `20c9e88a5c007461a703f1c213572b073196113e`, `better-auth/create-auth` | Tidak dinyatakan pada metadata/repository yang diperiksa | Dipasang global untuk penggunaan lokal. Tidak disalin atau dipublikasikan; batas Google-only dan Better Auth proyek tetap berlaku. |
| `better-auth-best-practices` | `better-auth/skills`, `20c9e88a5c007461a703f1c213572b073196113e`, `better-auth/best-practices` (nama direktori skill diinstal sesuai metadata) | Tidak dinyatakan pada metadata/repository yang diperiksa | Dipasang global untuk penggunaan lokal; gunakan dokumentasi yang cocok dengan versi paket saat dipilih. Tidak disalin atau dipublikasikan. |
| `security-best-practices` | `openai/skills`, `49f948faa9258a0c61caceaf225e179651397431`, `skills/.curated/security-best-practices` | Apache-2.0, dari `LICENSE.txt` skill | Dipasang global; instruksi utama dan referensi Python/FastAPI serta JavaScript/Express diperiksa. |
| `test-driven-development` | `obra/superpowers`, revisi instalasi global tidak diketahui | MIT pada repository upstream | Sudah tersedia global sebelum H1; tidak diduplikasi atau dipatok ulang. |
| `systematic-debugging` | `obra/superpowers`, revisi instalasi global tidak diketahui | MIT pada repository upstream | Sudah tersedia global sebelum H1; tidak diduplikasi atau dipatok ulang. |
| `verification-before-completion` | `obra/superpowers`, revisi instalasi global tidak diketahui | MIT pada repository upstream | Sudah tersedia global sebelum H1; tidak diduplikasi atau dipatok ulang. |

## Penggunaan menurut pekerjaan

- AI Engine: `gemini-api-dev`, `prompt-engineering-patterns`, `llm-evaluation`, `systematic-debugging`.
- Backend: `fastapi`, `python-testing-patterns`, `test-driven-development`.
- Kontrak API: `openapi-spec-generation`.
- Database: `postgresql-table-design`.
- Authentication: `create-auth`, `better-auth-best-practices`.
- Keamanan: `security-best-practices`.
- Verifikasi akhir: `verification-before-completion`.

Sebelum menggunakan skill, baca `SKILL.md` dan referensi pendukung yang sesuai. Periksa skrip pendukung sebelum digunakan; tidak ada supporting script yang dijalankan pada H1. Panduan skill Gemini menyebut model/SDK baru, sedangkan keputusan model dan SDK proyek masih terbuka; jangan mengganti kandidat, SDK, fallback, atau disclosure secara otomatis. Contoh LangChain/RAG dan teknologi di luar batas proyek harus diabaikan.

Tidak ada skill frontend yang dipasang untuk Khairul. Ia menggunakan agent serta skill yang dikelolanya sendiri. Neon PostgreSQL dipilih oleh Product Owner pada 2026-12-05 (D-025). Tidak ada skill tambahan yang diperlukan untuk fondasi offline dan tidak ada resource database baru yang dibuat oleh agent.

## Cara memasang ulang dengan aman

Gunakan installer resmi Codex `install-skill-from-github.py`, metode unduh, direktori global skill Codex, dan commit sumber yang sama pada tabel. Periksa dahulu apakah nama skill telah tersedia agar tidak membuat duplikasi. Nama repositori/path yang tepat tercatat pada tabel; `better-auth-best-practices` menggunakan nama instalasi tersebut walaupun path upstream-nya `best-practices`. Jangan menginstal semua skill sekaligus tanpa kebutuhan, jangan menjalankan skrip yang belum ditinjau, dan jangan commit file hasil instalasi. Lisensi Better Auth belum dinyatakan pada metadata yang diperiksa, sehingga paket lokal tidak dipublikasikan.
