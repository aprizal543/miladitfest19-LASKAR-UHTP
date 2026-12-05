# Inventaris dan Persiapan Environment

**Pemeriksaan:** 5 Desember 2026, Windows x64, workspace resmi FixKarier. Versi di bawah adalah hasil pemeriksaan aktual; tidak ada tool yang dipasang atau diperbarui untuk inventarisasi.

## Environment yang tersedia

| Komponen | Hasil pemeriksaan | Catatan |
|---|---|---|
| Sistem operasi | Windows 10.0.26300, x64 | PowerShell 5.1.26100.9818 |
| Penyimpanan `D:` | 20.400.754.688 byte tersedia | Kapasitas yang tersedia saat pemeriksaan |
| Git | 2.45.2.windows.1 | `origin` adalah repository resmi; branch `main` |
| Python | 3.12.7 | Tersedia untuk backend |
| uv | 0.11.19 | Tersedia |
| Node.js | v22.22.2 | Tersedia |
| npm | 10.9.7 | Gunakan `npm.cmd` di PowerShell bila shim `npm.ps1` terhalang kebijakan eksekusi |
| Codex CLI | 0.163.0 | Installer skill resmi Codex tersedia lokal |
| PostgreSQL client (`psql`) | Tidak tersedia | Belum dibutuhkan pada H1 |
| Skills CLI | Tidak tersedia | Skill H1 dipasang dengan installer resmi Codex |
| `npx` | Tersedia | Tidak digunakan untuk memasang aplikasi pada H1 |

Tidak diperiksa atau dijalankan: database, OAuth, Gemini API, dan data CV. Tidak ada kredensial yang dibaca atau ditampilkan.

## MCP dan alat coding agent

Tool MCP tersedia untuk GitHub, Figma, Stitch, Canva, ChatGPT Space/document control, pencarian web, DevRelay, Graphify, dan Codex TUI. Tool ini tidak berarti akses database atau izin menjalankan layanan eksternal. Gunakan hanya ketika relevan dan sesuai persetujuan proyek. Integrasi GitHub MCP yang diperiksa tidak memiliki izin push; push checkpoint dilakukan melalui Git CLI resmi yang terautentikasi.

## Pemeriksaan ulang

Di PowerShell, jalankan pemeriksaan versi berikut dari workspace tanpa mencetak environment variables:

```powershell
Get-Location
git --version
python --version
uv --version
node --version
npm.cmd --version
codex --version
if (Get-Command psql -ErrorAction SilentlyContinue) { psql --version }
```

Untuk Git, sebelum perubahan periksa `git rev-parse --show-toplevel`, `git remote -v`, `git branch --show-current`, dan `git status -sb`; kemudian jalankan `git fetch origin main` dan bandingkan `HEAD` dengan `origin/main`. Jangan mencetak isi `.env`, token, URL database bercredential, atau secret ketika memeriksa konfigurasi.

## Status kesiapan

Toolchain dasar Python, uv, Node.js, npm, Git, dan Codex tersedia. `psql` dan Skills CLI belum tersedia. Tidak ada instalasi PostgreSQL client atau perubahan versi pada milestone H1. Daftar skill resmi, lokasi global, pin sumber, dan lisensinya ada di [AGENT_SKILLS.md](AGENT_SKILLS.md). Untuk mereproduksi setup skill, gunakan installer Codex resmi yang ditunjuk pada dokumen tersebut dan pin pada revisi sumber yang dicatat; jangan menyalin paket skill ke repository tanpa peninjauan lisensi dan kebutuhan tim.
