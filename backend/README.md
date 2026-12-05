# Backend FixKarier

Aprizal mengelola modul FastAPI ini. Fondasi H2.1 menyediakan `GET /health` publik pada port 8000. Operasi bisnis belum dibuka sampai autentikasi dan state sementara siap.

## Menjalankan lokal

1. Jalankan `uv sync` dari direktori `backend/`.
2. Salin `.env.example` ke `.env` dan sesuaikan origin frontend jika perlu. Jangan commit `.env`.
3. Jalankan `uv run uvicorn app.main:app --host 127.0.0.1 --port 8000 --workers 1`.

Pemeriksaan: `uv run pytest`, `uv run ruff check .`, `uv run ruff format --check .`, dan `uv lock --check`.

Baca [instruksi modul](AGENTS.md), [arsitektur sistem](../docs/02-architecture/SYSTEM_ARCHITECTURE.md), dan [kontrak OpenAPI](../docs/03-api/openapi-contract.yaml). Data CV asli belum boleh dikirim ke provider eksternal sebelum gerbang privasi terpenuhi.

Parser PDF/DOCX H2.2 tersedia sebagai fungsi internal `app.parsers.documents.parse_cv`; tidak ada endpoint upload yang dibuka. Parser memakai memori proses, batas ukuran resmi, evidence ID deterministik, dan penyamaran kontak sebelum hasil diberikan ke integrasi AI.
