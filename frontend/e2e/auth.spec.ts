import { expect, test } from "@playwright/test"

import { expectNoHorizontalOverflow, trackPageErrors } from "./helpers"

test("menampilkan layar masuk lalu membuka dashboard analisis di mode fixture", async ({
  page,
}) => {
  const errors = trackPageErrors(page)

  await page.goto("/analisis")

  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Halo! Senang bertemu denganmu.",
    })
  ).toBeVisible()
  await expect(page.getByText("Masuk untuk mulai analisis CV.")).toBeVisible()

  const signInButton = page.getByRole("button", { name: "Masuk dengan Google" })
  await expect(signInButton).toBeVisible()
  await expectNoHorizontalOverflow(page)

  await signInButton.click()

  await expect(
    page.getByRole("heading", { level: 1, name: "Siapkan langkah kariermu." })
  ).toBeVisible()
  await expect(
    page.getByRole("heading", { level: 2, name: "Unggah CV" })
  ).toBeVisible()
  await expectNoHorizontalOverflow(page)

  errors.assertNoErrors()
})
