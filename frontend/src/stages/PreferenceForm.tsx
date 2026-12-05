import { useId } from "react"

import type { LearningPreferences } from "@/api/client"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { DIFFICULTY_LABEL, LANGUAGE_LABEL } from "@/lib/labels"

const ALL_VALUE = "all"
const BUDGET_FORMATTER = new Intl.NumberFormat("id-ID")

type PreferenceFormProps = {
  preferences: LearningPreferences
  disabled?: boolean
  onChange: (next: LearningPreferences) => void
}

export function PreferenceForm({
  preferences,
  disabled = false,
  onChange,
}: PreferenceFormProps) {
  const idPrefix = useId()
  const budgetId = `${idPrefix}-budget`
  const durationId = `${idPrefix}-duration`
  const durationMandatoryId = `${idPrefix}-duration-mandatory`
  const languageId = `${idPrefix}-language`
  const languageMandatoryId = `${idPrefix}-language-mandatory`
  const difficultyId = `${idPrefix}-difficulty`
  const difficultyMandatoryId = `${idPrefix}-difficulty-mandatory`

  const budgetDisplay =
    preferences.max_budget != null
      ? BUDGET_FORMATTER.format(preferences.max_budget)
      : ""

  const durationHours =
    preferences.max_duration_minutes != null
      ? String(preferences.max_duration_minutes / 60)
      : ""

  const hasDuration = preferences.max_duration_minutes != null
  const hasLanguage = Boolean(preferences.language)
  const hasDifficulty = Boolean(preferences.difficulty)

  function handleBudgetChange(raw: string) {
    const digits = raw.replace(/\D/g, "")
    if (digits === "") {
      onChange({ ...preferences, max_budget: null })
      return
    }
    const amount = Number(digits)
    if (!Number.isSafeInteger(amount)) {
      return
    }
    onChange({ ...preferences, max_budget: amount })
  }

  function handleDurationChange(raw: string) {
    const trimmed = raw.trim()
    if (trimmed === "") {
      onChange({
        ...preferences,
        max_duration_minutes: null,
        duration_mandatory: false,
      })
      return
    }

    const hours = Number(trimmed)
    if (!Number.isFinite(hours) || hours < 1) {
      onChange({
        ...preferences,
        max_duration_minutes: null,
        duration_mandatory: false,
      })
      return
    }

    onChange({
      ...preferences,
      max_duration_minutes: Math.round(hours * 60),
    })
  }

  function handleLanguageChange(value: string) {
    const nextLanguage = value === ALL_VALUE ? null : value
    onChange({
      ...preferences,
      language: nextLanguage,
      language_mandatory: nextLanguage ? preferences.language_mandatory : false,
    })
  }

  function handleDifficultyChange(value: string) {
    const nextDifficulty = value === ALL_VALUE ? null : value
    onChange({
      ...preferences,
      difficulty: nextDifficulty,
      difficulty_mandatory: nextDifficulty
        ? preferences.difficulty_mandatory
        : false,
    })
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Field>
        <FieldLabel htmlFor={budgetId}>Anggaran maksimal</FieldLabel>
        <InputGroup className="h-10 rounded-lg bg-card">
          <InputGroupAddon align="inline-start">Rp</InputGroupAddon>
          <InputGroupInput
            id={budgetId}
            type="text"
            inputMode="numeric"
            value={budgetDisplay}
            disabled={disabled}
            placeholder="Contoh: 150.000"
            onChange={(event) => handleBudgetChange(event.target.value)}
          />
        </InputGroup>
        <FieldDescription>Isi 0 untuk kursus gratis saja.</FieldDescription>
      </Field>

      <Field>
        <FieldLabel htmlFor={durationId}>Durasi maksimal</FieldLabel>
        <InputGroup className="h-10 rounded-lg bg-card">
          <InputGroupInput
            id={durationId}
            type="number"
            min={1}
            step={1}
            value={durationHours}
            disabled={disabled}
            placeholder="Contoh: 4"
            onChange={(event) => handleDurationChange(event.target.value)}
          />
          <InputGroupAddon align="inline-end">jam</InputGroupAddon>
        </InputGroup>
        <Field
          orientation="horizontal"
          data-disabled={disabled || !hasDuration ? "true" : undefined}
        >
          <Checkbox
            id={durationMandatoryId}
            checked={hasDuration && preferences.duration_mandatory}
            disabled={disabled || !hasDuration}
            onCheckedChange={(checked) =>
              onChange({
                ...preferences,
                duration_mandatory: checked === true,
              })
            }
          />
          <FieldLabel htmlFor={durationMandatoryId} className="font-normal">
            Wajib
            <span className="sr-only"> untuk durasi maksimal</span>
          </FieldLabel>
        </Field>
      </Field>

      <Field>
        <FieldLabel htmlFor={languageId}>Bahasa</FieldLabel>
        <Select
          value={preferences.language ?? ALL_VALUE}
          disabled={disabled}
          onValueChange={handleLanguageChange}
        >
          <SelectTrigger
            id={languageId}
            className="h-10 w-full rounded-lg bg-card"
          >
            <SelectValue placeholder="Semua bahasa" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_VALUE}>Semua bahasa</SelectItem>
            {Object.entries(LANGUAGE_LABEL).map(([code, label]) => (
              <SelectItem key={code} value={code}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Field
          orientation="horizontal"
          data-disabled={disabled || !hasLanguage ? "true" : undefined}
        >
          <Checkbox
            id={languageMandatoryId}
            checked={hasLanguage && preferences.language_mandatory}
            disabled={disabled || !hasLanguage}
            onCheckedChange={(checked) =>
              onChange({
                ...preferences,
                language_mandatory: checked === true,
              })
            }
          />
          <FieldLabel htmlFor={languageMandatoryId} className="font-normal">
            Wajib
            <span className="sr-only"> untuk bahasa</span>
          </FieldLabel>
        </Field>
      </Field>

      <Field>
        <FieldLabel htmlFor={difficultyId}>Tingkat</FieldLabel>
        <Select
          value={preferences.difficulty ?? ALL_VALUE}
          disabled={disabled}
          onValueChange={handleDifficultyChange}
        >
          <SelectTrigger
            id={difficultyId}
            className="h-10 w-full rounded-lg bg-card"
          >
            <SelectValue placeholder="Semua tingkat" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_VALUE}>Semua tingkat</SelectItem>
            {Object.entries(DIFFICULTY_LABEL).map(([code, label]) => (
              <SelectItem key={code} value={code}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Field
          orientation="horizontal"
          data-disabled={disabled || !hasDifficulty ? "true" : undefined}
        >
          <Checkbox
            id={difficultyMandatoryId}
            checked={hasDifficulty && preferences.difficulty_mandatory}
            disabled={disabled || !hasDifficulty}
            onCheckedChange={(checked) =>
              onChange({
                ...preferences,
                difficulty_mandatory: checked === true,
              })
            }
          />
          <FieldLabel htmlFor={difficultyMandatoryId} className="font-normal">
            Wajib
            <span className="sr-only"> untuk tingkat</span>
          </FieldLabel>
        </Field>
      </Field>
    </div>
  )
}
