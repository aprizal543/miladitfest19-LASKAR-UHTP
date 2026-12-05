import { useState } from "react"
import { AlertCircle } from "lucide-react"

import { AppShell, type AppSessionInfo } from "@/components/app/AppShell"
import type { PanelId } from "@/components/app/AppSidebar"
import { FixtureBanner } from "@/components/app/FixtureBanner"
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
import { syntheticSession } from "@/fixtures/synthetic-session"
import { AUTH_SERVICE_ERROR, USE_FIXTURES, useAuth } from "@/lib/auth"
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

function createInitialSession(): AppSessionInfo | null {
  if (!USE_FIXTURES) {
    return null
  }
  const state = new URLSearchParams(window.location.search).get("state")?.trim()
  return state ? syntheticSession(state) : null
}

function StagePlaceholderPanel({ stage }: { stage: StageDefinition }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>{stage.title}</h2>
        </CardTitle>
        <CardDescription>{stage.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">
          Bagian ini sedang disiapkan.
        </p>
      </CardContent>
    </Card>
  )
}

function PrivacyPanel() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>Privasi &amp; Data</h2>
        </CardTitle>
        <CardDescription>
          Ringkasan batas akun, persetujuan pemrosesan CV, dan masa berlaku sesi
          analisis di FixKarier.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-foreground">
          {PRIVACY_FACTS.map((fact) => (
            <li key={fact}>{fact}</li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}

export function Analysis() {
  const auth = useAuth()
  const [isSigningIn, setIsSigningIn] = useState(false)
  const [session, setSession] = useState<AppSessionInfo | null>(
    createInitialSession
  )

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

  async function handleEndSession() {
    // ponytail: di mode fixture cukup kosongkan state lokal; ganti dengan DELETE /api/v1/sessions/{session_id} pada task data layer.
    setSession(null)
  }

  async function handleSignOut() {
    await auth.signOut()
    setSession(null)
  }

  async function handleDeleteAccount() {
    await auth.deleteAccount()
    setSession(null)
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
      session={session}
      onEndSession={handleEndSession}
      onSignOut={handleSignOut}
      onDeleteAccount={handleDeleteAccount}
      renderPanel={renderPanel}
    />
  )
}
