import { Lock, ShieldCheck } from "lucide-react"

import { NavUser } from "@/components/app/NavUser"
import { EndSessionButton, SessionStatusPill } from "@/components/app/SiteHeader"
import { Wordmark } from "@/components/app/Wordmark"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar"
import type { AuthUser } from "@/lib/auth"
import { STAGES, type StageNumber } from "@/lib/stages"

export type PanelId = StageNumber | "privacy"

type AppSidebarProps = {
  user: AuthUser
  activePanel: PanelId
  currentStage: StageNumber
  unlockedStage: StageNumber
  expiresAt: string | null
  onSelectPanel: (panel: PanelId) => void
  onRequestEndSession: () => void
  onRequestSignOut: () => void
  onRequestDeleteAccount: () => void
}

const STAGE_BUTTON_CLASS =
  "h-10 gap-3 px-3 text-sidebar-foreground/70 [&_svg]:size-[18px] data-active:bg-secondary data-active:font-semibold data-active:text-primary hover:data-active:bg-secondary/80 data-active:[&_svg]:text-primary"

export function AppSidebar({
  user,
  activePanel,
  currentStage,
  unlockedStage,
  expiresAt,
  onSelectPanel,
  onRequestEndSession,
  onRequestSignOut,
  onRequestDeleteAccount,
}: AppSidebarProps) {
  const { state, isMobile, setOpenMobile } = useSidebar()
  const isCollapsed = state === "collapsed" && !isMobile

  function handleSelect(panel: PanelId) {
    onSelectPanel(panel)
    if (isMobile) {
      setOpenMobile(false)
    }
  }

  function handleAction(action: () => void) {
    if (isMobile) {
      setOpenMobile(false)
    }
    action()
  }

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-16 flex-row items-center border-b border-sidebar-border px-4 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-2">
        <Wordmark iconOnly={isCollapsed} />
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup className="pt-3">
          <nav aria-label="Tahap analisis">
            <SidebarMenu className="gap-1">
              {STAGES.map((stage) => {
                const isLocked = stage.step > unlockedStage
                const isCompleted = stage.step < currentStage
                const isActive = activePanel === stage.step
                const Icon = isLocked ? Lock : stage.icon

                return (
                  <SidebarMenuItem key={stage.step}>
                    <SidebarMenuButton
                      type="button"
                      isActive={isActive}
                      disabled={isLocked}
                      tooltip={stage.title}
                      aria-current={isActive ? "page" : undefined}
                      className={STAGE_BUTTON_CLASS}
                      onClick={() => handleSelect(stage.step)}
                    >
                      <Icon aria-hidden="true" />
                      <span>
                        {stage.title}
                        {isCompleted && (
                          <span className="sr-only">, selesai</span>
                        )}
                      </span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </nav>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="gap-2 border-t border-sidebar-border p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              type="button"
              isActive={activePanel === "privacy"}
              tooltip="Privasi & Data"
              aria-current={activePanel === "privacy" ? "page" : undefined}
              className={STAGE_BUTTON_CLASS}
              onClick={() => handleSelect("privacy")}
            >
              <ShieldCheck aria-hidden="true" />
              <span>Privasi &amp; Data</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>

        {isMobile && (
          <>
            <SidebarSeparator className="mx-0" />
            <div className="flex flex-col gap-2 px-1 py-1">
              <SessionStatusPill expiresAt={expiresAt} className="w-fit" />
              <EndSessionButton
                disabled={!expiresAt}
                onClick={() => handleAction(onRequestEndSession)}
                className="w-fit"
              />
            </div>
          </>
        )}

        <SidebarSeparator className="mx-0" />
        <NavUser
          user={user}
          onSignOut={() => handleAction(onRequestSignOut)}
          onDeleteAccount={() => handleAction(onRequestDeleteAccount)}
        />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
