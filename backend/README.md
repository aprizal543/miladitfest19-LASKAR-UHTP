# Backend FixKarier

Aprizal mengelola modul FastAPI ini. Fondasi H2.1 menyediakan `GET /health` publik pada port 8000. Operasi bisnis belum dibuka sampai autentikasi dan state sementara siap.

## Menjalankan lokal

1. Jalankan `uv sync` dari direktori `backend/`.
2. Salin `.env.example` ke `.env` dan sesuaikan origin frontend jika perlu. Jangan commit `.env`.
3. Jalankan `uv run uvicorn app.main:app --host 127.0.0.1 --port 8000 --workers 1`.

Pemeriksaan: `uv run pytest`, `uv run ruff check .`, `uv run ruff format --check .`, dan `uv lock --check`.

Baca [instruksi modul](AGENTS.md), [arsitektur sistem](../docs/02-architecture/SYSTEM_ARCHITECTURE.md), dan [kontrak OpenAPI](../docs/03-api/openapi-contract.yaml). Data CV asli belum boleh dikirim ke provider eksternal sebelum gerbang privasi terpenuhi.

Parser PDF/DOCX H2.2 tersedia sebagai fungsi internal `app.parsers.documents.parse_cv`; tidak ada endpoint upload yang dibuka. Parser memakai memori proses, batas ukuran resmi, evidence ID deterministik, dan penyamaran kontak sebelum hasil diberikan ke integrasi AI.

H2.3 menyediakan satu adapter Gemini internal dan tiga tugas AI. Pemanggilan live memerlukan `allow_live=True` secara eksplisit, keputusan pemilik proyek, kredensial lokal, dan fixture sintetis; tidak ada fallback otomatis. Pemetaan semantik serta saran model tetap berstatus `uncertain` sampai pemeriksaan berikutnya. Tidak ada endpoint AI publik pada H2.3.

H2.4 menyediakan model SQLAlchemy 2.x dan migrasi Alembic awal untuk lima tabel katalog di schema `career`. Runtime membaca `DATABASE_URL` (Neon pooled); migrasi membaca `DATABASE_URL_DIRECT` dan mewajibkan `DATABASE_TARGET=development` atau `testing`. Keduanya harus menggunakan URL PostgreSQL ber-TLS. Isi `.env` dari branch nonproduction yang telah diverifikasi; H2 tidak mengakses atau memigrasikan `production`. Tanpa credential, pengujian metadata/migrasi tetap offline dan koneksi aktual berstatus pending.

H2.5 menambahkan verifier `EdDSA` yang membatasi issuer/audience dan masa JWT maksimal lima menit, mengambil JWKS dari URL tepercaya, serta memverifikasi `(sub, sid)` terhadap Better Auth pada setiap request. Auth callbacks menggunakan endpoint backend privat dengan shared secret untuk mem-fence session/user yang dicabut. Pasang `INTERNAL_SERVICE_SECRET`, `BETTER_AUTH_JWKS_URL`, `BETTER_AUTH_JWT_ISSUER`, `BETTER_AUTH_JWT_AUDIENCE`, dan `AUTH_SESSION_VERIFY_URL` di `.env` hanya setelah service auth lokal siap. Endpoint bisnis belum dibuka; kontrak OpenAPI tidak berubah.
