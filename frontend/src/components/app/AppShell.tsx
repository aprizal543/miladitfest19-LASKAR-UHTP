import { useState, type CSSProperties, type ReactNode } from "react"
import { CheckCircle2 } from "lucide-react"

import type { SessionView } from "@/api/client"
import { AppSidebar, type PanelId } from "@/components/app/AppSidebar"
import {
  ConfirmDialog,
  type ConfirmAction,
} from "@/components/app/ConfirmDialog"
import { MobileBottomNav } from "@/components/app/MobileBottomNav"
import { SiteHeader } from "@/components/app/SiteHeader"
import { WorkflowStepper } from "@/components/app/WorkflowStepper"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import type { AuthUser } from "@/lib/auth"
import { getStageProgress, STAGES } from "@/lib/stages"

type AppShellProps = {
  user: AuthUser
  session: SessionView | null
  topAlert?: ReactNode
  onEndSession: () => Promise<void>
  onSignOut: () => Promise<void>
  onDeleteAccount: () => Promise<void>
  renderPanel: (
    panel: PanelId,
    selectPanel: (panel: PanelId) => void
  ) => ReactNode
}

function getPanelTitle(panel: PanelId): string {
  if (panel === "privacy") {
    return "Privasi & Data"
  }
  return STAGES[panel - 1].title
}

export function AppShell({
  user,
  session,
  topAlert,
  onEndSession,
  onSignOut,
  onDeleteAccount,
  renderPanel,
}: AppShellProps) {
  const [picked, setPicked] = useState<PanelId | null>(null)
  const [dialogAction, setDialogAction] = useState<ConfirmAction | null>(null)
  const [sessionEnded, setSessionEnded] = useState(false)

  const progress = getStageProgress(session?.state)
  const activePanel: PanelId =
    picked === "privacy"
      ? "privacy"
      : picked !== null && picked <= progress.unlocked
        ? picked
        : progress.current

  async function handleConfirm(action: ConfirmAction) {
    if (action === "end_session") {
      await onEndSession()
      setPicked(null)
      setSessionEnded(true)
      return
    }
    if (action === "sign_out") {
      await onSignOut()
      return
    }
    await onDeleteAccount()
  }

  return (
    <SidebarProvider
      style={{ "--sidebar-width": "230px" } as CSSProperties}
    >
      <AppSidebar
        user={user}
        activePanel={activePanel}
        currentStage={progress.current}
        unlockedStage={progress.unlocked}
        onSelectPanel={setPicked}
        onRequestSignOut={() => setDialogAction("sign_out")}
        onRequestDeleteAccount={() => setDialogAction("delete_account")}
      />

      <SidebarInset className="min-w-0 bg-cream">
        <SiteHeader
          user={user}
          panelTitle={getPanelTitle(activePanel)}
          expiresAt={session?.expires_at ?? null}
          onOpenPrivacy={() => setPicked("privacy")}
          onEndSession={() => setDialogAction("end_session")}
          onSignOut={() => setDialogAction("sign_out")}
          onDeleteAccount={() => setDialogAction("delete_account")}
        />

        <div className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col gap-6 px-4 pt-8 pb-28 sm:px-6 md:pb-8 lg:px-12">
          <section className="border-b border-border pb-8">
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              <span
                className="size-2 rounded-full bg-primary"
                aria-hidden="true"
              />
              <span>Ruang karier kamu</span>
            </p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground lg:text-3xl">
              Siapkan langkah kariermu.
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Pahami keterampilanmu, bandingkan dengan kebutuhan pekerjaan, dan
              temukan langkah pengembangan yang relevan.
            </p>
          </section>

          {topAlert}

          {/* Pesan hilang sendiri begitu sesi baru dibuat (unggah CV berikutnya). */}
          {sessionEnded && !session && (
            <Alert role="status" className="border-primary/20 bg-secondary">
              <CheckCircle2 className="text-primary" aria-hidden="true" />
              <AlertDescription className="text-foreground">
                Sesi analisis sudah diakhiri. CV, hasil analisis, dan
                rekomendasinya sudah dihapus.
              </AlertDescription>
            </Alert>
          )}

          <div className="hidden md:block">
            <WorkflowStepper
              current={progress.current}
              unlocked={progress.unlocked}
              activePanel={activePanel}
              onSelect={setPicked}
            />
          </div>

          <section aria-label={getPanelTitle(activePanel)}>
            {renderPanel(activePanel, setPicked)}
          </section>
        </div>

        <MobileBottomNav
          current={progress.current}
          unlocked={progress.unlocked}
          activePanel={activePanel}
          onSelect={setPicked}
        />
      </SidebarInset>

      <ConfirmDialog
        action={dialogAction}
        onClose={() => setDialogAction(null)}
        onConfirm={handleConfirm}
      />
    </SidebarProvider>
  )
}
