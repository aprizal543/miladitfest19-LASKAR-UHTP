import { useState } from "react"
import { useMutation } from "@tanstack/react-query"
import {
  AlertCircle,
  FileSearch,
  LoaderCircle,
  Plus,
  Undo2,
} from "lucide-react"

import type {
  CvConfirmationRequest,
  CvFact,
  CvProfile,
} from "@/api/client"
import { SectionCard } from "@/components/app/SectionCard"
import { DecorShape } from "@/components/landing/DecorShape"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { FACT_CATEGORY_LABEL } from "@/lib/labels"
import { STAGES } from "@/lib/stages"
import { FactDialog } from "@/stages/FactDialog"
import { FactRow } from "@/stages/FactRow"

const countFormatter = new Intl.NumberFormat("id-ID")

export type ConfirmPanelProps = {
  profile: CvProfile
  isConfirmed: boolean
  onConfirm: (body: CvConfirmationRequest) => Promise<void>
  onReupload: () => void
}

export function ConfirmPanel({
  profile,
  isConfirmed,
  onConfirm,
  onReupload,
}: ConfirmPanelProps) {
  const stage = STAGES[1]
  const [facts, setFacts] = useState<CvFact[]>(() => profile.facts)
  const [removedFactIds, setRemovedFactIds] = useState<string[]>([])
  const [editing, setEditing] = useState<CvFact | "new" | null>(null)
  // ponytail: hanya penghapusan terakhir yang bisa diurungkan; poin lama tetap bisa dikembalikan dengan pindah tahap sebelum disimpan.
  const [lastRemoved, setLastRemoved] = useState<{
    fact: CvFact
    index: number
  } | null>(null)

  const mutation = useMutation({
    mutationFn: onConfirm,
  })

  const originalFactById = new Map(
    profile.facts.map((fact) => [fact.fact_id, fact])
  )

  const groupedFacts = Object.entries(FACT_CATEGORY_LABEL)
    .map(([category, label]) => ({
      category,
      label,
      items: facts.filter((fact) => fact.category === category),
    }))
    .filter((group) => group.items.length > 0)

  function handleSaveFact(category: CvFact["category"], text: string) {
    if (editing === "new") {
      setFacts((prev) => [
        ...prev,
        {
          fact_id: crypto.randomUUID(),
          category,
          text,
          confirmation: "user_provided",
          evidence_refs: [],
        },
      ])
    } else if (editing !== null) {
      const targetId = editing.fact_id
      setFacts((prev) =>
        prev.map((item) =>
          item.fact_id === targetId ? { ...item, category, text } : item
        )
      )
    }
    setEditing(null)
  }

  function handleRemoveFact(factId: string) {
    const index = facts.findIndex((item) => item.fact_id === factId)
    if (index === -1) return
    setLastRemoved({ fact: facts[index], index })
    setFacts((prev) => prev.filter((item) => item.fact_id !== factId))
    if (originalFactById.has(factId)) {
      setRemovedFactIds((prev) =>
        prev.includes(factId) ? prev : [...prev, factId]
      )
    }
  }

  function handleUndoRemove() {
    if (!lastRemoved) return
    const { fact, index } = lastRemoved
    setFacts((prev) => [...prev.slice(0, index), fact, ...prev.slice(index)])
    setRemovedFactIds((prev) => prev.filter((id) => id !== fact.fact_id))
    setLastRemoved(null)
  }

  function handleConfirm() {
    if (facts.length === 0 || mutation.isPending) return

    const confirmedFacts: CvFact[] = facts.map((fact) => {
      const original = originalFactById.get(fact.fact_id)
      const isModifiedOrManual =
        !original ||
        original.confirmation === "user_provided" ||
        fact.category !== original.category ||
        fact.text !== original.text

      return {
        ...fact,
        confirmation: isModifiedOrManual ? "user_provided" : "confirmed",
      }
    })

    const body: CvConfirmationRequest = {
      confirmed_profile: {
        facts: confirmedFacts,
        evidence_blocks: profile.evidence_blocks,
      },
      removed_fact_ids: removedFactIds,
    }

    mutation.mutate(body)
  }

  const dialogKey =
    editing === "new" ? "new" : editing !== null ? editing.fact_id : "closed"

  return (
    <SectionCard
      eyebrow={`Langkah ${stage.code}`}
      title={stage.title}
      description={stage.description}
    >
      <div className="space-y-6">
        {lastRemoved && (
          // key memaksa mount ulang supaya fokus pindah ke Urungkan di setiap penghapusan.
          <div
            key={lastRemoved.fact.fact_id}
            role="status"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-secondary px-4 py-3"
          >
            <p className="line-clamp-2 min-w-0 flex-1 text-sm break-words text-foreground">
              Poin “{lastRemoved.fact.text}” dihapus.
            </p>
            <Button
              type="button"
              variant="outline"
              autoFocus
              disabled={mutation.isPending}
              onClick={handleUndoRemove}
              className="h-11 rounded-xl md:h-8"
            >
              <Undo2 className="size-4" aria-hidden="true" />
              Urungkan
            </Button>
          </div>
        )}

        {facts.length > 0 ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                {countFormatter.format(facts.length)} poin dari CV kamu
              </p>
              <Button
                type="button"
                disabled={mutation.isPending}
                onClick={() => setEditing("new")}
                className="min-h-11 rounded-xl px-4 font-semibold"
              >
                <Plus className="size-4" aria-hidden="true" />
                <span>Tambah poin</span>
              </Button>
            </div>

            <div className="space-y-4">
              {groupedFacts.map((group) => (
                <div
                  key={group.category}
                  className="overflow-hidden rounded-xl border border-border bg-cream/40"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
                    <h3 className="text-sm font-semibold text-foreground">
                      {group.label}
                    </h3>
                    <Badge variant="outline">
                      {countFormatter.format(group.items.length)}
                    </Badge>
                  </div>
                  <ul className="divide-y divide-border">
                    {group.items.map((fact) => (
                      <li key={fact.fact_id}>
                        <FactRow
                          fact={fact}
                          evidenceBlocks={profile.evidence_blocks}
                          disabled={mutation.isPending}
                          onEdit={() => setEditing(fact)}
                          onRemove={() => handleRemoveFact(fact.fact_id)}
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="relative overflow-hidden rounded-xl border border-border bg-cream/40">
            <DecorShape className="-top-6 -left-6 size-16 rotate-12 bg-highlight/40" />
            <DecorShape className="-right-6 -bottom-6 size-20 -rotate-12 bg-teal/20 [animation-delay:-3s]" />
            <Empty className="relative z-10 py-10">
              <EmptyHeader>
                <EmptyMedia
                  variant="icon"
                  className="size-11 rounded-xl bg-secondary text-primary"
                >
                  <FileSearch className="size-5" aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle className="text-base font-semibold text-foreground">
                  Belum ada informasi
                </EmptyTitle>
                <EmptyDescription>
                  Tidak ada informasi yang terbaca dari CV. Tambahkan poin secara manual atau unggah ulang CV.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent className="flex-row flex-wrap justify-center">
                <Button
                  type="button"
                  disabled={mutation.isPending}
                  onClick={() => setEditing("new")}
                  className="h-11 rounded-xl px-5 font-semibold"
                >
                  <Plus className="size-4" aria-hidden="true" />
                  <span>Tambah poin</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={mutation.isPending}
                  onClick={onReupload}
                  className="h-11 rounded-xl px-5"
                >
                  Unggah ulang CV
                </Button>
              </EmptyContent>
            </Empty>
          </div>
        )}

        {mutation.error && (
          <Alert variant="destructive">
            <AlertCircle aria-hidden="true" />
            <AlertDescription>{mutation.error.message}</AlertDescription>
          </Alert>
        )}

        <div className="space-y-3">
          {isConfirmed && (
            <p className="text-sm text-muted-foreground">
              Isi CV ini sudah disimpan. Perubahan baru akan dipakai di analisis berikutnya.
            </p>
          )}

          <Button
            type="button"
            size="lg"
            disabled={facts.length === 0 || mutation.isPending}
            onClick={handleConfirm}
            className="h-11 rounded-xl px-5 font-semibold"
          >
            {mutation.isPending ? (
              <>
                <LoaderCircle
                  className="size-4 motion-safe:animate-spin"
                  aria-hidden="true"
                />
                Menyimpan…
              </>
            ) : (
              "Simpan dan lanjutkan"
            )}
          </Button>
        </div>
      </div>

      <FactDialog
        key={dialogKey}
        open={editing !== null}
        onOpenChange={(open) => {
          if (!open) setEditing(null)
        }}
        fact={editing === "new" ? null : editing}
        onSave={handleSaveFact}
      />
    </SectionCard>
  )
}
