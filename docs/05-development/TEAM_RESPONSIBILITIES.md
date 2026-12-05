# Team Responsibilities

The application has exactly two developers. The repository is shared; module ownership keeps work focused while API and integration decisions remain collaborative.

## Aprizal

**Role:** Team Leader, Technical Lead, Backend and AI Engineer.

**Ownership:** `backend/`, `auth-service/`, backend architecture, FastAPI REST API, document parsing, AI Engine and prompt engineering, evidence validation, authentication and authorization, database and migrations, skill matching and skill-gap logic, recommendation algorithms, backend testing and security, and integration coordination.

## Khairul Anuar

**Role:** Frontend Engineer.

**Ownership:** `frontend/`, frontend architecture, UI/UX implementation, design system implementation, authentication interface, five-stage user workflow, API consumption, responsive and accessibility implementation, frontend testing, and browser integration testing.

Khairul uses his own AI coding agent. The shared root/module instructions and canonical docs provide the complete product and engineering context; a separate master prompt is not required.

## Shared responsibilities

- Review the canonical API contract and agree on any semantic change before implementation.
- Coordinate cross-module integration and bugs without editing another owner's module unannounced.
- Run integration testing and final MVP verification.
- Confirm demo and submission readiness using actual evidence.

## Collaboration strategy

Seluruh pekerjaan dilakukan langsung pada `main`; feature branch, branch `develop`, dan pull request bukan alur rutin. Sebelum mulai dan sebelum push, fetch `origin/main`, bandingkan riwayat, serta sinkronkan tanpa menghapus commit atau perubahan pengembang lain. Jika konflik tidak dapat diselesaikan dengan aman, hentikan operasi dan koordinasikan dengan pemilik berkas. Dilarang force push.

Gunakan commit kecil dan terfokus dengan format `<jenis>(<modul>): <deskripsi bahasa Indonesia>`. Dokumentasikan setiap perubahan teknis bermakna dalam bahasa Indonesia formal dan catat checkpoint stabil di [Development Log](DEVELOPMENT_LOG.md) sebelum push. Backend dan frontend tetap dapat berjalan paralel selama asumsi kontrak jelas. Hindari Git Flow yang kompleks dan penambahan peran pengembang.
