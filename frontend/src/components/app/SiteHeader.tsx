import { ShieldCheck, TimerOff } from "lucide-react"

import {
  AccountMenuItems,
  UserAvatar,
  UserIdentity,
} from "@/components/app/NavUser"
import { Wordmark } from "@/components/app/Wordmark"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import type { AuthUser } from "@/lib/auth"
import { cn } from "@/lib/utils"

const TIME_FORMATTER = new Intl.DateTimeFormat("id-ID", {
  hour: "2-digit",
  minute: "2-digit",
})

type SessionStatusPillProps = {
  expiresAt: string | null
  className?: string
}

function SessionStatusPill({
  expiresAt,
  className,
}: SessionStatusPillProps) {
  if (!expiresAt) {
    return (
      <span
        className={cn(
          "inline-flex items-center rounded-full border border-border bg-secondary px-3 py-1 text-xs text-muted-foreground tabular-nums",
          className
        )}
      >
        Belum ada analisis
      </span>
    )
  }

  const formattedTime = TIME_FORMATTER.format(new Date(expiresAt))

  return (
    <span
      title="Sesi berakhir setelah 60 menit tidak aktif"
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1 text-xs text-foreground tabular-nums",
        className
      )}
    >
      <span
        className="size-1.5 shrink-0 rounded-full bg-success"
        aria-hidden="true"
      />
      <span>Sesi aktif sampai {formattedTime}</span>
    </span>
  )
}

type SiteHeaderProps = {
  user: AuthUser
  panelTitle: string
  expiresAt: string | null
  onOpenPrivacy: () => void
  onEndSession: () => void
  onSignOut: () => void
  onDeleteAccount: () => void
}

// HP tidak memakai sidebar (tahap lewat bottom bar), jadi menu sidebar pindah ke tombol avatar ini.
function MobileAccountMenu({
  user,
  expiresAt,
  onOpenPrivacy,
  onEndSession,
  onSignOut,
  onDeleteAccount,
}: Omit<SiteHeaderProps, "panelTitle">) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Menu akun ${user.name}`}
        className="inline-flex size-11 items-center justify-center rounded-full focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <UserAvatar user={user} />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="min-w-64 rounded-lg" align="end" sideOffset={8}>
        <DropdownMenuLabel className="flex flex-col gap-2 px-2 py-1.5 font-normal">
          <div className="flex items-center gap-2">
            <UserIdentity user={user} />
          </div>
          <SessionStatusPill expiresAt={expiresAt} className="w-fit" />
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="min-h-11 md:min-h-0" onSelect={onOpenPrivacy}>
          <ShieldCheck aria-hidden="true" />
          <span>Privasi &amp; Data</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          className="min-h-11 md:min-h-0"
          disabled={!expiresAt}
          onSelect={onEndSession}
        >
          <TimerOff aria-hidden="true" />
          <span>Akhiri sesi</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <AccountMenuItems onSignOut={onSignOut} onDeleteAccount={onDeleteAccount} />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function SiteHeader({
  user,
  panelTitle,
  expiresAt,
  onOpenPrivacy,
  onEndSession,
  onSignOut,
  onDeleteAccount,
}: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border bg-background px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <SidebarTrigger className="-ml-1 hidden md:inline-flex" />
        <Separator
          orientation="vertical"
          className="my-auto hidden h-4 md:block"
        />
        <nav
          aria-label="Lokasi halaman"
          className="hidden min-w-0 items-center gap-2 text-sm md:flex"
        >
          <span className="shrink-0 text-muted-foreground">Ruang Analisis</span>
          <span className="text-muted-foreground/60" aria-hidden="true">
            /
          </span>
          <span className="truncate font-semibold text-foreground">
            {panelTitle}
          </span>
        </nav>
        <div className="md:hidden">
          <Wordmark className="h-7" />
        </div>
      </div>

      <div className="hidden items-center gap-3 md:flex">
        <SessionStatusPill expiresAt={expiresAt} />
        <button
          type="button"
          disabled={!expiresAt}
          onClick={onEndSession}
          className="inline-flex min-h-8 items-center justify-center rounded-md px-2.5 py-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase transition-colors hover:bg-error/10 hover:text-error focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
        >
          Akhiri sesi
        </button>
      </div>

      <div className="md:hidden">
        <MobileAccountMenu
          user={user}
          expiresAt={expiresAt}
          onOpenPrivacy={onOpenPrivacy}
          onEndSession={onEndSession}
          onSignOut={onSignOut}
          onDeleteAccount={onDeleteAccount}
        />
      </div>
    </header>
  )
}
