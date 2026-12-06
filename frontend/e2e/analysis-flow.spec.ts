import { expect, test } from "@playwright/test"

import {
  expectNoHorizontalOverflow,
  signInWithFixture,
  trackPageErrors,
  uploadSyntheticCv,
} from "./helpers"

test("menjalankan alur lima tahap analisis sampai daftar kursus tampil", async ({
  page,
}) => {
  const errors = trackPageErrors(page)

  await page.goto("/analisis")
  await signInWithFixture(page)

  // Tahap 1: Unggah CV
  await expect(
    page.getByRole("heading", { level: 2, name: "Unggah CV" })
  ).toBeVisible()
  await expectNoHorizontalOverflow(page)
  await uploadSyntheticCv(page)

  // Tahap 2: Periksa Isi CV
  await expect(
    page.getByRole("heading", { level: 2, name: "Periksa Isi CV" })
  ).toBeVisible()
  await expect(page.getByText("6 poin dari CV kamu")).toBeVisible()
  await expectNoHorizontalOverflow(page)
  await page.getByRole("button", { name: "Simpan dan lanjutkan" }).click()

  // Tahap 3: Tentukan Target Karier
  await expect(
    page.getByRole("heading", { level: 2, name: "Tentukan Target Karier" })
  ).toBeVisible()
  await expectNoHorizontalOverflow(page)
  await page
    .getByLabel("Posisi yang ingin kamu lamar")
    .fill("Analis Data Junior")
  await page
    .getByLabel("Persyaratan lowongan")
    .fill(
      "Wajib mampu mengolah data harian menggunakan Microsoft Excel, menguasai SQL, dan menyusun visualisasi data dengan Power BI atau Tableau."
    )
  await page.getByRole("button", { name: "Mulai analisis" }).click()

  // Tahap 4: Analisis Keterampilan (mode fixture memproses sekitar 2,8 detik)
  await expect(
    page.getByRole("heading", {
      level: 2,
      name: "Ringkasan Analisis Keterampilan",
    })
  ).toBeVisible({ timeout: 10000 })
  await expect(
    page.getByRole("heading", {
      level: 2,
      name: "Perbandingan CV dan Lowongan",
    })
  ).toBeVisible()
  await expect(
    page.getByRole("heading", { level: 2, name: "Prioritas Pengembangan" })
  ).toBeVisible()
  await expect(
    page.getByRole("heading", { level: 2, name: "Perkuat CV Kamu" })
  ).toBeVisible()
  await expectNoHorizontalOverflow(page)
  await page.getByRole("button", { name: "Lanjut ke Rekomendasi" }).click()

  // Tahap 5: Rekomendasi Belajar
  await expect(
    page.getByRole("heading", { level: 2, name: "Rekomendasi Belajar" })
  ).toBeVisible()
  await expect(page.getByText("Belum ada rekomendasi")).toBeVisible()
  await expectNoHorizontalOverflow(page)

  await page
    .getByRole("button", { name: "Atur rencana belajar" })
    .first()
    .click()

  const dialog = page.getByRole("dialog", { name: "Atur Rencana Belajar" })
  await expect(dialog).toBeVisible()
  await dialog
    .getByRole("group", { name: /^SQL/ })
    .getByRole("radio", { name: "Mau mempelajari" })
    .click()
  await dialog
    .getByRole("group", { name: /^Power BI atau Tableau/ })
    .getByRole("radio", { name: "Mau mempelajari" })
    .click()
  await dialog.getByRole("button", { name: "Tampilkan rekomendasi" }).click()

  await expect(dialog).toBeHidden()
  await expect(
    page.getByText("3 kursus dari katalog FixKarier")
  ).toBeVisible()
  await expect(
    page.getByRole("heading", {
      level: 3,
      name: "Dasar SQL untuk Pengolahan Data Bisnis",
    })
  ).toBeVisible()
  await expect(
    page.getByRole("heading", {
      level: 3,
      name: "Pengantar Dashboard Interaktif dengan Power BI",
    })
  ).toBeVisible()
  await expect(
    page.getByRole("heading", {
      level: 3,
      name: "Practical Visual Analytics with Tableau",
    })
  ).toBeVisible()
  await expectNoHorizontalOverflow(page)

  errors.assertNoErrors()
})
