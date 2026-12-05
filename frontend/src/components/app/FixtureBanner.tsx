import { Info } from "lucide-react"

import { USE_FIXTURES } from "@/lib/auth"

export function FixtureBanner() {
  if (!USE_FIXTURES) {
    return null
  }

  return (
    <div
      role="status"
      className="flex items-center gap-2 border-b border-warning/20 bg-warning/10 px-4 py-2 text-xs font-medium text-warning sm:px-6"
    >
      <Info className="size-4 shrink-0" aria-hidden="true" />
      <span>Data contoh sintetis: mode fixture, tidak terhubung ke server.</span>
    </div>
  )
}
