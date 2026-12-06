import { Buffer } from "node:buffer"
import { expect, type Page } from "@playwright/test"

const SYNTHETIC_CV_FILE = {
  name: "cv-sintetis.pdf",
  mimeType: "application/pdf",
  buffer: Buffer.from("%PDF-1.4\n% FixKarier synthetic test\n"),
}

export function trackPageErrors(page: Page) {
  const errors: string[] = []

  page.on("pageerror", (error) => {
    errors.push(`pageerror: ${error.message}`)
  })

  page.on("console", (message) => {
    if (message.type() === "error") {
      errors.push(`console.error: ${message.text()}`)
    }
  })

  return {
    assertNoErrors() {
      expect(errors, "Tidak boleh ada console.error atau pageerror").toEqual([])
    },
  }
}

export async function expectNoHorizontalOverflow(page: Page): Promise<void> {
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }))

  expect(
    scrollWidth,
    `Overflow horizontal terdeteksi: scrollWidth (${scrollWidth}) > clientWidth (${clientWidth})`
  ).toBeLessThanOrEqual(clientWidth)
}

export async function signInWithFixture(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Masuk dengan Google" }).click()
  await expect(
    page.getByRole("heading", { level: 1, name: "Siapkan langkah kariermu." })
  ).toBeVisible()
}

export async function uploadSyntheticCv(page: Page): Promise<void> {
  await page.getByLabel("Pilih file CV").setInputFiles(SYNTHETIC_CV_FILE)
  await expect(page.getByText(SYNTHETIC_CV_FILE.name)).toBeVisible()
  await page
    .getByRole("checkbox", {
      name: /Saya setuju CV dan persyaratan lowongan/,
    })
    .check()
  await page.getByRole("button", { name: "Unggah dan proses CV" }).click()
  await expect(
    page.getByRole("heading", { level: 2, name: "Periksa Isi CV" })
  ).toBeVisible()
}
