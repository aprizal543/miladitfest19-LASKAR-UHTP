import { expect, test } from "@playwright/test"

import { expectNoHorizontalOverflow, trackPageErrors } from "./helpers"

test("menampilkan halaman utama dan mengarahkan ke halaman analisis", async ({
  page,
  isMobile,
}) => {
  const errors = trackPageErrors(page)

  await page.goto("/")

  await expect(
    page.getByRole("heading", {
      level: 1,
      name: /Kenali potensimu\.\s*Bangun kariermu\./,
    })
  ).toBeVisible()

  if (isMobile) {
    await page.getByRole("button", { name: "Buka menu navigasi" }).click()
    const mobileNav = page.getByRole("navigation", { name: "Navigasi seluler" })
    await expect(mobileNav.getByRole("link", { name: "Fitur" })).toBeVisible()
    await expect(
      mobileNav.getByRole("link", { name: "Cara Kerja" })
    ).toBeVisible()
    await expect(
      mobileNav.getByRole("link", { name: "Tentang Kami" })
    ).toBeVisible()
    await expectNoHorizontalOverflow(page)
    await page.getByRole("button", { name: "Tutup menu navigasi" }).click()
  } else {
    const mainNav = page.getByRole("navigation", { name: "Navigasi utama" })
    await expect(mainNav.getByRole("link", { name: "Fitur" })).toBeVisible()
    await expect(
      mainNav.getByRole("link", { name: "Cara Kerja" })
    ).toBeVisible()
    await expect(
      mainNav.getByRole("link", { name: "Tentang Kami" })
    ).toBeVisible()
  }

  await expectNoHorizontalOverflow(page)

  await page
    .getByRole("main")
    .getByRole("link", { name: "Mulai Analisis CV" })
    .first()
    .click()

  await expect(page).toHaveURL(/\/analisis$/)
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Halo! Senang bertemu denganmu.",
    })
  ).toBeVisible()
  await expectNoHorizontalOverflow(page)

  errors.assertNoErrors()
})
