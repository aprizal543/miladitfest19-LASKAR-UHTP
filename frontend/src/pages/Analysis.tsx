import { useState, type ReactNode } from "react"
import { AlertCircle } from "lucide-react"

import { ApiError } from "@/api/client"
import { useAnalysisSession } from "@/api/session"
import { AppShell } from "@/components/app/AppShell"
import type { PanelId } from "@/components/app/AppSidebar"
import { FixtureBanner } from "@/components/app/FixtureBanner"
import { SectionCard } from "@/components/app/SectionCard"
import { Wordmark } from "@/components/app/Wordmark"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { AUTH_SERVICE_ERROR, useAuth } from "@/lib/auth"
import { STAGES, type StageDefinition } from "@/lib/stages"

const PRIVACY_FACTS = [
  "Akun Google hanya digunakan untuk masuk dan tidak memberi izin memproses CV.",
  "Persetujuan memproses CV diminta secara terpisah saat kamu mengunggah CV.",
  "CV dan hasil analisis tidak disimpan secara permanen.",
  "Sesi analisis berakhir setelah 60 menit tidak aktif dan paling lama 4 jam.",
  "Akhiri Sesi menghapus sesi analisis beserta isinya.",
  "Keluar menghapus sesi analisis di perangkat ini, sementara perangkat lain tetap masuk.",
  "Hapus akun menghapus akun dan sesi analisis kamu.",
] as const

function StagePlaceholderPanel({ stage }: { stage: StageDefinition }) {
  return (
    <SectionCard
      eyebrow={`Tahap ${stage.code}`}
      title={stage.title}
      description={stage.description}
    >
      <p className="text-sm text-muted-foreground">
        Bagian ini sedang disiapkan.
      </p>
    </SectionCard>
  )
}

function PrivacyPanel() {
  return (
    <SectionCard
      title="Privasi & Data"
      description="Ringkasan batas akun, persetujuan pemrosesan CV, dan masa berlaku sesi analisis di FixKarier."
    >
      <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-foreground">
        {PRIVACY_FACTS.map((fact) => (
          <li key={fact}>{fact}</li>
        ))}
      </ul>
    </SectionCard>
  )
}

export function Analysis() {
  const auth = useAuth()
  const analysis = useAnalysisSession(!!auth.user)
  const [isSigningIn, setIsSigningIn] = useState(false)

  if (auth.isPending) {
    return (
      <main
        role="status"
        className="flex min-h-svh items-center justify-center bg-workspace px-4 text-sm text-muted-foreground"
      >
        Memeriksa status masuk...
      </main>
    )
  }

  if (!auth.user) {
    const isServiceError = auth.error === AUTH_SERVICE_ERROR

    async function handleSignIn() {
      setIsSigningIn(true)
      try {
        await auth.signIn()
      } finally {
        setIsSigningIn(false)
      }
    }

    return (
      <div className="flex min-h-svh flex-col bg-workspace">
        <FixtureBanner />
        <main className="flex flex-1 items-center justify-center px-4 py-12">
          <Card className="w-full max-w-md">
            <CardHeader className="gap-3">
              <Wordmark />
              <div className="space-y-1.5">
                <CardTitle>
                  <h1 className="text-xl font-semibold tracking-tight text-foreground">
                    Masuk untuk mulai analisis
                  </h1>
                </CardTitle>
                <CardDescription className="leading-relaxed">
                  FixKarier memakai akun Google hanya untuk masuk. Persetujuan
                  memproses CV diminta terpisah saat kamu mengunggah CV.
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {auth.error && (
                <Alert variant="destructive">
                  <AlertCircle aria-hidden="true" />
                  <AlertDescription className="flex flex-col gap-2">
                    <span>{auth.error}</span>
                    {isServiceError && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="w-fit"
                        onClick={auth.retry}
                      >
                        Coba lagi
                      </Button>
                    )}
                  </AlertDescription>
                </Alert>
              )}

              <Button
                type="button"
                size="lg"
                className="w-full font-semibold"
                disabled={isSigningIn}
                onClick={handleSignIn}
              >
                {isSigningIn ? "Mengalihkan..." : "Masuk dengan Google"}
              </Button>

              <div className="text-center">
                <a
                  href="/"
                  className="inline-flex rounded-md px-2 py-1 text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  Kembali ke beranda
                </a>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    )
  }

  async function handleSignOut() {
    await auth.signOut()
    analysis.setSessionId(null)
  }

  async function handleDeleteAccount() {
    await auth.deleteAccount()
    analysis.setSessionId(null)
  }

  function renderTopAlert(): ReactNode {
    if (!analysis.error) return null

    const status =
      analysis.error instanceof ApiError ? analysis.error.status : null
    let actionLabel = "Coba lagi"
    let onAction = () => {
      void analysis.refetch()
    }

    if (status === 404) {
      actionLabel = "Mulai dari awal"
      onAction = () => analysis.setSessionId(null)
    } else if (status === 401) {
      actionLabel = "Masuk lagi"
      onAction = () => {
        void auth.signIn()
      }
    }

    return (
      <Alert variant="destructive">
        <AlertCircle aria-hidden="true" />
        <AlertDescription className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <span>{analysis.error.message}</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-fit shrink-0"
            onClick={onAction}
          >
            {actionLabel}
          </Button>
        </AlertDescription>
      </Alert>
    )
  }

  function renderPanel(panel: PanelId) {
    if (panel === "privacy") {
      return <PrivacyPanel />
    }
    return <StagePlaceholderPanel stage={STAGES[panel - 1]} />
  }

  return (
    <AppShell
      user={auth.user}
      session={analysis.session}
      topAlert={renderTopAlert()}
      onEndSession={analysis.deleteSession}
      onSignOut={handleSignOut}
      onDeleteAccount={handleDeleteAccount}
      renderPanel={renderPanel}
    />
  )
}
