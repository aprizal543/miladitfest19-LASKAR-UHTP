import type { EvidenceStatus } from "@/api/client"
import { Badge } from "@/components/ui/badge"
import { EVIDENCE_STATUS } from "@/lib/labels"
import { cn } from "@/lib/utils"

export function StatusBadge({ status }: { status: EvidenceStatus }) {
  const meta = EVIDENCE_STATUS[status]

  return (
    <Badge variant="outline" className={cn("gap-1.5", meta.badgeClassName)}>
      <span
        className={cn("size-1.5 shrink-0 rounded-full", meta.barClassName)}
        aria-hidden="true"
      />
      <span>{meta.label}</span>
    </Badge>
  )
}
