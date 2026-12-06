import { useState, type ReactNode } from "react"
import { AlertCircle } from "lucide-react"

import { ApiError } from "@/api/client"
import { useAnalysisSession } from "@/api/session"
import { AppShell } from "@/components/app/AppShell"
import type { PanelId } from "@/components/app/AppSidebar"
import { LoginScreen } from "@/components/app/LoginScreen"
import { SectionCard } from "@/components/app/SectionCard"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth"
import { STAGES, type StageDefinition } from "@/lib/stages"
import { AnalysisPanel } from "@/stages/AnalysisPanel"
import { ConfirmPanel } from "@/stages/ConfirmPanel"
import { RecommendationPanel } from "@/stages/RecommendationPanel"
import { TargetPanel } from "@/stages/TargetPanel"
import { UploadPanel } from "@/stages/UploadPanel"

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
      eyebrow={`Langkah ${stage.code}`}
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
  const [accountDeleted, setAccountDeleted] = useState(false)

  if (auth.isPending) {
    return (
      <main
        role="status"
        className="flex min-h-svh items-center justify-center bg-cream px-4 text-sm text-muted-foreground"
      >
        Memeriksa status masuk…
      </main>
    )
  }

  if (!auth.user) {
    return (
      <LoginScreen
        error={auth.error}
        accountDeleted={accountDeleted}
        onRetry={auth.retry}
        onSignIn={() => {
          setAccountDeleted(false)
          return auth.signIn()
        }}
      />
    )
  }

  async function handleSignOut() {
    await auth.signOut()
    analysis.setSessionId(null)
  }

  async function handleDeleteAccount() {
    await auth.deleteAccount()
    analysis.setSessionId(null)
    setAccountDeleted(true)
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
            className="h-11 w-fit shrink-0 md:h-7"
            onClick={onAction}
          >
            {actionLabel}
          </Button>
        </AlertDescription>
      </Alert>
    )
  }

  function renderPanel(
    panel: PanelId,
    selectPanel: (panel: PanelId) => void
  ) {
    if (panel === "privacy") {
      return <PrivacyPanel />
    }

    if (panel === 1) {
      return (
        <UploadPanel
          hasCv={!!analysis.session?.cv_profile}
          onUpload={async (file) => {
            await analysis.uploadCv(file)
            selectPanel(2)
          }}
        />
      )
    }

    const session = analysis.session
    if (panel === 2 && session?.cv_profile) {
      return (
        <ConfirmPanel
          key={`${session.session_id}-${session.revision}`}
          profile={session.cv_profile}
          isConfirmed={session.state !== "awaiting_cv_confirmation"}
          onConfirm={async (body) => {
            await analysis.confirmCv(body)
            selectPanel(3)
          }}
          onReupload={() => selectPanel(1)}
        />
      )
    }

    if (panel === 3) {
      return (
        <TargetPanel
          hasAnalysis={!!session?.analysis}
          target={analysis.target}
          analysisFailed={analysis.analysisFailed}
          onSubmit={async (body) => {
            await analysis.startAnalysis(body)
            selectPanel(4)
          }}
        />
      )
    }

    if (panel === 4 && session) {
      return (
        <AnalysisPanel
          state={session.state}
          analysis={session.analysis}
          profile={session.cv_profile}
          target={analysis.target}
          cvFileName={analysis.cvFileName}
          onSelectStage={selectPanel}
        />
      )
    }

    if (panel === 5 && session?.analysis) {
      return (
        <RecommendationPanel
          key={session.analysis.analysis_revision}
          analysis={session.analysis}
          recommendations={session.recommendations}
          onSubmit={analysis.requestRecommendations}
        />
      )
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
