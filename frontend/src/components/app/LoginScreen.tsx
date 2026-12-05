import { useState } from "react"
import { AlertCircle, CheckCircle2, LoaderCircle } from "lucide-react"

import { Wordmark } from "@/components/app/Wordmark"
import { DecorShape } from "@/components/landing/DecorShape"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { AUTH_SERVICE_ERROR } from "@/lib/auth"

type LoginScreenProps = {
  error: string | null
  accountDeleted: boolean
  onRetry: () => void
  onSignIn: () => Promise<void>
}

export function LoginScreen({
  error,
  accountDeleted,
  onRetry,
  onSignIn,
}: LoginScreenProps) {
  const [isSigningIn, setIsSigningIn] = useState(false)
  const isServiceError = error === AUTH_SERVICE_ERROR

  async function handleSignIn() {
    setIsSigningIn(true)
    try {
      await onSignIn()
    } finally {
      setIsSigningIn(false)
    }
  }

  return (
    <div className="flex min-h-svh flex-col bg-cream">
      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:py-12">
        <div className="relative grid w-full max-w-5xl overflow-hidden rounded-3xl bg-card shadow-xl md:min-h-[600px] md:grid-cols-[55fr_45fr]">
          <section className="relative flex min-h-[180px] flex-col justify-between overflow-hidden bg-linear-to-b from-sage/50 via-cream to-cream p-6 sm:px-8 md:p-10 md:pr-20 lg:pr-24">
            <div className="relative z-10">
              <Wordmark />
            </div>

            <div className="relative z-10 my-auto space-y-2 pt-4 pb-2 md:pt-0 md:pb-14">
              <p className="text-2xl leading-tight font-extrabold tracking-[0.22em] text-primary/85 sm:tracking-[0.3em] md:text-4xl lg:text-5xl">
                SELAMAT DATANG
              </p>
              <p className="text-sm text-muted-foreground">
                Kenali potensimu. Bangun kariermu.
              </p>
            </div>

            <DecorShape className="-bottom-14 -left-8 size-32 rotate-12 bg-sage/80 md:-bottom-20 md:-left-10 md:size-56" />
            <DecorShape className="-bottom-16 left-1/4 size-36 -rotate-12 bg-teal/30 [animation-delay:-3s] md:-bottom-24 md:left-[22%] md:size-64" />
            <DecorShape className="right-12 -bottom-12 size-28 rotate-6 bg-highlight/50 [animation-delay:-5s] md:right-16 md:-bottom-16 md:size-52" />
            <DecorShape className="-right-8 -bottom-14 size-28 -rotate-12 bg-sage/80 [animation-delay:-7s] md:-right-6 md:-bottom-20 md:size-48" />
          </section>

          <section className="relative z-10 flex flex-col justify-center gap-6 bg-primary px-6 py-10 text-primary-foreground sm:px-10">
            <svg
              aria-hidden="true"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-y-0 right-full hidden h-full w-20 translate-x-px md:block lg:w-24"
            >
              <path
                className="fill-primary"
                d="M100 0 L78 0 C48 16 14 26 40 50 C66 74 70 84 24 100 L100 100 Z"
              />
            </svg>

            <div className="space-y-2">
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Halo! Senang bertemu denganmu.
              </h1>
              <p className="text-sm text-primary-foreground/80 sm:text-base">
                Masuk untuk mulai analisis CV.
              </p>
            </div>

            {accountDeleted && (
              <Alert role="status" className="border-0 bg-secondary">
                <CheckCircle2 className="text-primary" aria-hidden="true" />
                <AlertDescription className="text-foreground">
                  Akun kamu sudah dihapus beserta semua sesi analisisnya.
                  Masuk lagi dengan Google akan membuat akun baru.
                </AlertDescription>
              </Alert>
            )}

            {error && (
              <Alert variant="destructive">
                <AlertCircle aria-hidden="true" />
                <AlertDescription className="flex flex-col gap-2">
                  <span>{error}</span>
                  {isServiceError && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-11 w-fit text-foreground md:h-7"
                      onClick={onRetry}
                    >
                      Coba lagi
                    </Button>
                  )}
                </AlertDescription>
              </Alert>
            )}

            <Button
              type="button"
              disabled={isSigningIn}
              onClick={handleSignIn}
              className="h-12 w-full gap-2.5 rounded-full bg-secondary text-base font-semibold text-primary hover:bg-secondary/90 focus-visible:ring-2 focus-visible:ring-highlight focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
            >
              {isSigningIn ? (
                <LoaderCircle
                  className="size-4 motion-safe:animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <img src="/google-g.svg" alt="" className="size-5" />
              )}
              <span>
                {isSigningIn ? "Mengalihkan…" : "Masuk dengan Google"}
              </span>
            </Button>

            <p className="text-sm leading-relaxed text-primary-foreground/80">
              FixKarier memakai akun Google hanya untuk masuk. Persetujuan
              memproses CV diminta terpisah saat kamu mengunggah CV.
            </p>

            <a
              href="/"
              className="inline-flex min-h-11 w-fit items-center rounded-md px-1 py-0.5 text-sm text-primary-foreground/80 underline underline-offset-4 transition-colors hover:text-primary-foreground focus-visible:ring-2 focus-visible:ring-highlight focus-visible:ring-offset-2 focus-visible:ring-offset-primary focus-visible:outline-none"
            >
              Kembali ke beranda
            </a>
          </section>
        </div>
      </main>
    </div>
  )
}
