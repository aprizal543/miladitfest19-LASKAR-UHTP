import { ChevronsUpDown, LogOut, Trash2 } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import type { AuthUser } from "@/lib/auth"

type NavUserProps = {
  user: AuthUser
  onSignOut: () => void
  onDeleteAccount: () => void
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "U"
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

export function UserAvatar({ user }: { user: AuthUser }) {
  return (
    <Avatar className="size-8 rounded-full">
      {user.image && <AvatarImage src={user.image} alt={user.name} />}
      <AvatarFallback className="rounded-full bg-secondary text-xs font-semibold text-foreground">
        {getInitials(user.name)}
      </AvatarFallback>
    </Avatar>
  )
}

export function UserIdentity({ user }: { user: AuthUser }) {
  return (
    <>
      <UserAvatar user={user} />
      <div className="grid flex-1 text-left text-sm leading-tight">
        <span className="truncate font-semibold text-foreground">
          {user.name}
        </span>
        <span className="truncate text-xs text-muted-foreground">
          {user.email}
        </span>
      </div>
    </>
  )
}

// Keluar dan Hapus akun, dipakai menu akun sidebar (desktop) dan header (HP).
export function AccountMenuItems({
  onSignOut,
  onDeleteAccount,
}: Omit<NavUserProps, "user">) {
  return (
    <>
      <DropdownMenuItem className="min-h-11 md:min-h-0" onSelect={onSignOut}>
        <LogOut aria-hidden="true" />
        <span>Keluar</span>
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem
        variant="destructive"
        className="min-h-11 md:min-h-0"
        onSelect={onDeleteAccount}
      >
        <Trash2 aria-hidden="true" />
        <span>Hapus akun</span>
      </DropdownMenuItem>
    </>
  )
}

export function NavUser({ user, onSignOut, onDeleteAccount }: NavUserProps) {
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              aria-label={`Menu akun ${user.name}`}
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <UserIdentity user={user} />
              <ChevronsUpDown
                className="ml-auto size-4 text-muted-foreground"
                aria-hidden="true"
              />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="min-w-56 rounded-lg"
            side="right"
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-2 py-1.5 text-left text-sm">
                <UserIdentity user={user} />
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <AccountMenuItems
              onSignOut={onSignOut}
              onDeleteAccount={onDeleteAccount}
            />
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
