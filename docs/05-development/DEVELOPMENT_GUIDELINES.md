# Pedoman Pengembangan

Pedoman ini berlaku bagi Aprizal dan Khairul pada repository resmi FixKarier. Kepemilikan modul dan tanggung jawab bersama tercantum pada [Team Responsibilities](TEAM_RESPONSIBILITIES.md). Produk, batasan teknologi, privasi, keamanan, dan kontrak API dalam dokumentasi kanonis tetap menjadi acuan utama.

## Aturan branch dan sinkronisasi

1. Seluruh pengembangan dilakukan langsung pada branch `main`. Feature branch, branch `develop`, dan pull request bukan alur rutin.
2. Sebelum bekerja, periksa root Git, URL `origin`, branch, dan working tree. Pastikan branch lokal adalah `main`, lalu `fetch origin` dan bandingkan riwayat lokal dengan `origin/main`.
3. Jika remote lebih baru dan lokal belum memiliki commit tambahan, sinkronkan dengan fast-forward. Jika riwayat telah bercabang atau terdapat konflik, pertahankan seluruh pekerjaan dan hentikan operasi yang tidak dapat direkonsiliasi dengan aman.
4. Sebelum push, fetch kembali, periksa commit baru dari pengembang lain, dan pastikan commit lokal menjadi bagian dari riwayat remote setelah sinkronisasi.
5. Setelah push, pastikan commit terlihat pada `origin/main` dan working tree menunjukkan status yang diharapkan.
6. Dilarang menggunakan force push, reset destruktif, atau menghapus maupun menimpa perubahan pengembang lain.

## Dokumentasi dan development log

Dokumentasikan setiap fitur, inisialisasi modul, perbaikan bug, perubahan konfigurasi, dan perubahan teknis yang bermakna. Dokumentasi pengembangan baru ditulis dalam bahasa Indonesia formal yang singkat, jelas, dan mudah dipahami. Nama identifier source code tetap dalam bahasa Inggris.

Gunakan satu catatan pengembangan utama: [DEVELOPMENT_LOG.md](DEVELOPMENT_LOG.md). Setiap checkpoint bermakna mencatat ID milestone/pekerjaan, tanggal dan waktu aktual WIB, pengembang, modul, perubahan, hasil pemeriksaan aktual, kendala/keterbatasan, dan tahap berikutnya. Jangan mengarang hasil uji atau persentase. Catat checkpoint stabil, bukan setiap perubahan kecil, lalu commit dan push.

Catat keputusan produk/teknis yang mengubah batas atau pilihan yang disetujui pada [DECISION_LOG.md](DECISION_LOG.md). Jangan membuat laporan terpisah jika development log sudah memadai.

## Standar commit

Gunakan format `<jenis>(<modul>): <deskripsi bahasa Indonesia>` dengan jenis `feat`, `fix`, `docs`, `test`, `refactor`, `perf`, `build`, `chore`, `ci`, atau `security`.

Contoh:

- `feat(backend): menambahkan konfigurasi awal FastAPI`
- `fix(auth): memperbaiki validasi sesi autentikasi`
- `test(ai): menambahkan pengujian bukti ekstraksi`
- `docs: menetapkan aturan dokumentasi dan kolaborasi Git`

Buat commit kecil, terfokus, dan informatif. Hindari pesan umum seperti “update”, “fix bug”, “done”, atau “final”.

## Pengujian, keamanan, dan batas kerja

- Sebelum commit, tinjau seluruh perubahan, jalankan pemeriksaan yang relevan, perbaiki kegagalan yang berasal dari perubahan sendiri, perbarui development log, stage hanya berkas terkait, lalu periksa staged diff dan pola kredensial.
- Jalankan pengujian aplikasi yang relevan untuk perubahan aplikasi. Untuk perubahan dokumentasi, jalankan pemeriksaan tautan dan format yang tersedia. Jangan menyatakan pengujian aplikasi lulus apabila tidak dijalankan.
- Gunakan CV/JD sintetis sampai ketentuan provider dan persetujuan pengguna terpisah terpenuhi. Jangan mencatat kredensial, token, data pribadi, CV/JD mentah, prompt, atau respons model.
- Mulai implementasi aplikasi dari nol. Repository rehearsal hanya referensi; jangan menyalin kode, migrasi, fixture, API client hasil generate, build, dependency, credential, atau riwayat Git.
- Aprizal hanya mengubah `backend/` dan `auth-service/`; Khairul memiliki `frontend/`. Perubahan lintas modul memerlukan koordinasi. Jangan mengambil alih pekerjaan frontend Khairul.
- Pertahankan scope produk dan kontrak API `0.3.0-rc.2`. Khairul review dan joint freeze masih pending. Perubahan semantik kontrak harus disepakati bersama dan diperbarui pada YAML serta dokumentasi prose.

## Agent skills

Gunakan skill yang cocok dengan pekerjaan setelah memeriksa instruksi dan berkas pendukungnya. Dokumentasi proyek dan keputusan Product Owner mengungguli rekomendasi generik skill. Jangan menjalankan script pendukung sebelum meninjau isinya. Jangan memperluas arsitektur dengan LangChain, LangGraph, RAG, Redis, vector database, atau infrastruktur yang belum disetujui.

Inventaris environment aktual tersedia pada [DEVELOPMENT_ENVIRONMENT.md](DEVELOPMENT_ENVIRONMENT.md), sedangkan nama skill, sumber, revisi, lisensi, status, dan kegunaan dicatat di [AGENT_SKILLS.md](AGENT_SKILLS.md). Skill dipasang global untuk Aprizal; jangan memasukkan paket atau script skill lokal ke repository publik tanpa pemeriksaan lisensi dan keputusan yang sesuai. Khairul mengelola agent serta skill frontend-nya sendiri.

Untuk setiap penggunaan skill, baca `SKILL.md` dan supporting instructions yang relevan. Jangan menjalankan script pendukung yang belum diperiksa. Instruksi skill dapat memuat model/SDK atau teknologi yang berbeda dari keputusan FixKarier; jangan mengikuti perubahan model, provider, fallback, kontrak, atau infrastruktur tanpa keputusan eksplisit.
