import { expect, test } from "@playwright/test"

import {
  expectNoHorizontalOverflow,
  signInWithFixture,
  trackPageErrors,
  uploadSyntheticCv,
} from "./helpers"

test("mengakhiri sesi analisis lalu keluar kembali ke layar masuk", async ({
  page,
  isMobile,
}) => {
  const errors = trackPageErrors(page)

  await page.goto("/analisis")
  await signInWithFixture(page)
  await uploadSyntheticCv(page)

  await expect(
    page.getByRole("heading", { level: 2, name: "Periksa Isi CV" })
  ).toBeVisible()
  await expectNoHorizontalOverflow(page)

  if (isMobile) {
    await page
      .getByRole("button", { name: "Menu akun Pengguna Contoh" })
      .click()
    await page.getByRole("menuitem", { name: "Akhiri sesi" }).click()
  } else {
    await page.getByRole("button", { name: "Akhiri sesi" }).click()
  }

  const endSessionDialog = page.getByRole("alertdialog", {
    name: "Akhiri sesi analisis?",
  })
  await expect(endSessionDialog).toBeVisible()
  await endSessionDialog.getByRole("button", { name: "Akhiri sesi" }).click()

  await expect(endSessionDialog).toBeHidden()
  await expect(
    page.getByText(
      "Sesi analisis sudah diakhiri. CV, hasil analisis, dan rekomendasinya sudah dihapus."
    )
  ).toBeVisible()
  await expect(
    page.getByRole("heading", { level: 2, name: "Unggah CV" })
  ).toBeVisible()
  await expectNoHorizontalOverflow(page)

  await page.getByRole("button", { name: "Menu akun Pengguna Contoh" }).click()
  await page.getByRole("menuitem", { name: "Keluar" }).click()

  const signOutDialog = page.getByRole("alertdialog", {
    name: "Keluar dari FixKarier?",
  })
  await expect(signOutDialog).toBeVisible()
  await signOutDialog.getByRole("button", { name: "Keluar" }).click()

  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Halo! Senang bertemu denganmu.",
    })
  ).toBeVisible()
  await expect(
    page.getByRole("button", { name: "Masuk dengan Google" })
  ).toBeVisible()
  await expectNoHorizontalOverflow(page)

  errors.assertNoErrors()
})
