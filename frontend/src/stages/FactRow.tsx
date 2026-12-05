import { Pencil, Trash2 } from "lucide-react"

import type { CvFact, EvidenceBlock } from "@/api/client"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { EVIDENCE_STATUS } from "@/lib/labels"

export type FactRowProps = {
  fact: CvFact
  evidenceBlocks: EvidenceBlock[]
  disabled: boolean
  onEdit: () => void
  onRemove: () => void
}

export function FactRow({
  fact,
  evidenceBlocks,
  disabled,
  onEdit,
  onRemove,
}: FactRowProps) {
  const evidences = fact.evidence_refs
    .map((ref) => evidenceBlocks.find((block) => block.evidence_id === ref))
    .filter((block): block is EvidenceBlock => block !== undefined)

  return (
    <div className="flex items-start justify-between gap-3 px-4 py-3.5">
      <div className="min-w-0 flex-1 space-y-2">
        <p className="text-sm font-medium break-words text-foreground">
          {fact.text}
        </p>

        {(fact.confirmation === "needs_confirmation" ||
          fact.confirmation === "user_provided") && (
          <div className="flex flex-wrap items-center gap-1.5">
            {fact.confirmation === "needs_confirmation" && (
              <Badge
                variant="outline"
                className={EVIDENCE_STATUS.uncertain.badgeClassName}
              >
                Perlu dicek
              </Badge>
            )}
            {fact.confirmation === "user_provided" && (
              <Badge variant="secondary">Tambahan kamu</Badge>
            )}
          </div>
        )}

        {evidences.length > 0 && (
          <div className="space-y-1.5">
            {evidences.map((block) => (
              <blockquote
                key={block.evidence_id}
                className="border-l-2 border-primary/20 pl-3 text-xs leading-relaxed break-words text-muted-foreground italic"
              >
                <span>&ldquo;{block.quote}&rdquo;</span>
                {block.location && (
                  <span className="ml-1.5 not-italic">({block.location})</span>
                )}
              </blockquote>
            ))}
          </div>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          disabled={disabled}
          aria-label="Ubah poin"
          onClick={onEdit}
          className="size-11 rounded-xl text-muted-foreground hover:text-foreground"
        >
          <Pencil className="size-4" aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          disabled={disabled}
          aria-label="Hapus poin"
          onClick={onRemove}
          className="size-11 rounded-xl text-muted-foreground hover:text-destructive"
        >
          <Trash2 className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  )
}
