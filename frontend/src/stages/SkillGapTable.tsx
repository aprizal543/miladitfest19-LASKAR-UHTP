import type { EvidenceMapping, Requirement } from "@/api/client"
import { SectionCard } from "@/components/app/SectionCard"
import { StatusBadge } from "@/components/app/StatusBadge"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { IMPORTANCE_LABEL } from "@/lib/labels"
import { ActionCell, EvidenceCardList } from "@/stages/EvidenceCardList"

type SkillGapTableProps = {
  requirements: Requirement[]
  evidenceMappings: EvidenceMapping[]
  onSelectStage: (stage: 2 | 3 | 5) => void
}

export function SkillGapTable({
  requirements,
  evidenceMappings,
  onSelectStage,
}: SkillGapTableProps) {
  const mappingByRequirementId = new Map(
    evidenceMappings.map((mapping) => [mapping.requirement_id, mapping])
  )

  return (
    <SectionCard
      title="Perbandingan CV dan Lowongan"
      description="Tiap persyaratan lowongan dan buktinya di CV kamu"
    >
      <div className="hidden md:block">
        <div className="overflow-hidden rounded-xl border border-border">
          <Table>
            <TableHeader className="bg-cream/50">
              <TableRow className="hover:bg-transparent">
                <TableHead className="px-4 py-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  Keterampilan
                </TableHead>
                <TableHead className="px-4 py-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  Tingkat di lowongan
                </TableHead>
                <TableHead className="px-4 py-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  Bukti dalam CV
                </TableHead>
                <TableHead className="px-4 py-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  Status
                </TableHead>
                <TableHead className="px-4 py-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  Tindakan
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requirements.map((requirement) => {
                const mapping = mappingByRequirementId.get(
                  requirement.requirement_id
                )
                const quotes = mapping?.validated_quotes ?? []

                return (
                  <TableRow key={requirement.requirement_id}>
                    <TableCell className="min-w-52 px-4 py-3.5 align-top whitespace-normal">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold break-words text-foreground">
                          {requirement.text}
                        </span>
                        {requirement.alternative_logic === "or" && (
                          <Badge variant="outline">Salah satu</Badge>
                        )}
                      </div>
                      {requirement.source_quote && (
                        <p
                          title={requirement.source_quote}
                          className="mt-1.5 line-clamp-2 text-xs leading-relaxed break-words text-muted-foreground"
                        >
                          Dari lowongan: {requirement.source_quote}
                        </p>
                      )}
                    </TableCell>

                    <TableCell className="px-4 py-3.5 align-top">
                      <Badge variant="secondary">
                        {IMPORTANCE_LABEL[requirement.importance]}
                      </Badge>
                    </TableCell>

                    <TableCell className="min-w-64 px-4 py-3.5 align-top whitespace-normal">
                      {quotes.length > 0 ? (
                        <div className="space-y-1.5">
                          {quotes.map((quote, index) => (
                            <blockquote
                              key={`${requirement.requirement_id}-quote-${index}`}
                              className="border-l-2 border-primary/20 pl-3 text-sm leading-relaxed break-words text-foreground"
                            >
                              {quote}
                            </blockquote>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground italic">
                          Belum tercantum dalam CV.
                        </p>
                      )}
                      {mapping?.rationale && (
                        <p className="mt-2 text-xs leading-relaxed break-words text-muted-foreground">
                          {mapping.rationale}
                        </p>
                      )}
                    </TableCell>

                    <TableCell className="px-4 py-3.5 align-top">
                      {mapping ? (
                        <StatusBadge status={mapping.status} />
                      ) : (
                        <span className="text-sm text-muted-foreground">
                          Belum dipetakan
                        </span>
                      )}
                    </TableCell>

                    <TableCell className="px-4 py-3.5 align-top">
                      <ActionCell
                        action={mapping?.action}
                        onSelectStage={onSelectStage}
                      />
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      </div>

      <div className="md:hidden">
        <EvidenceCardList
          requirements={requirements}
          evidenceMappings={evidenceMappings}
          onSelectStage={onSelectStage}
        />
      </div>
    </SectionCard>
  )
}
