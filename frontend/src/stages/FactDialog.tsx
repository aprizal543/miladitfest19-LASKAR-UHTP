import { useId, useState, type FormEvent } from "react"

import type { CvFact } from "@/api/client"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { FACT_CATEGORY_LABEL } from "@/lib/labels"

function isFactCategory(value: string): value is CvFact["category"] {
  return value in FACT_CATEGORY_LABEL
}

export type FactDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  fact: CvFact | null
  onSave: (category: CvFact["category"], text: string) => void
}

export function FactDialog({
  open,
  onOpenChange,
  fact,
  onSave,
}: FactDialogProps) {
  const categoryId = useId()
  const textId = useId()
  const textErrorId = useId()

  const [category, setCategory] = useState<CvFact["category"]>(
    fact?.category ?? "skill"
  )
  const [text, setText] = useState(fact?.text ?? "")
  const [submitted, setSubmitted] = useState(false)

  const trimmedText = text.trim()
  const textError =
    submitted && trimmedText.length === 0
      ? "Teks fakta tidak boleh kosong."
      : null

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    if (!trimmedText) return
    onSave(category, trimmedText)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{fact ? "Ubah fakta" : "Tambah fakta"}</DialogTitle>
          <DialogDescription>
            Tulis fakta sesuai isi CV kamu. Fakta ini dipakai sebagai dasar
            analisis.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-4">
          <Field>
            <FieldLabel htmlFor={categoryId}>Kategori</FieldLabel>
            <Select
              value={category}
              onValueChange={(value) => {
                if (isFactCategory(value)) {
                  setCategory(value)
                }
              }}
            >
              <SelectTrigger
                id={categoryId}
                className="w-full rounded-xl data-[size=default]:h-11"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper">
                {Object.entries(FACT_CATEGORY_LABEL).map(([value, label]) => (
                  <SelectItem
                    key={value}
                    value={value}
                    className="min-h-11"
                  >
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field data-invalid={!!textError || undefined}>
            <FieldLabel htmlFor={textId}>Teks fakta</FieldLabel>
            <Textarea
              id={textId}
              rows={3}
              value={text}
              onChange={(event) => setText(event.target.value)}
              aria-invalid={!!textError}
              aria-describedby={textError ? textErrorId : undefined}
              placeholder="Contoh: Mengolah data laporan bulanan dengan Microsoft Excel"
              className="min-h-22 rounded-xl"
            />
            {textError && (
              <FieldError id={textErrorId}>{textError}</FieldError>
            )}
          </Field>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="h-11 rounded-xl px-5 font-semibold"
            >
              Batal
            </Button>
            <Button type="submit" className="h-11 rounded-xl px-5 font-semibold">
              Simpan
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
