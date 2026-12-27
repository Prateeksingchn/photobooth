"use client"

import { FORMATS, PAPERS, getPaper, type FormatId, type PaperId } from "@/lib/booth-options"
import { Button } from "@/components/ui/button"
import { MoodPhoto } from "@/components/site/mood-photo"
import { StepActions, StepHeading } from "@/components/booth/step-heading"
import { ArrowRight } from "lucide-react"

const optionClass =
  "relative scroll-mb-24 cursor-pointer rounded-lg border-2 border-border bg-card transition-colors hover:border-muted-foreground/40 has-[:checked]:border-primary has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50 has-[:disabled]:hover:border-border"

interface FormatStepProps {
  format: FormatId
  paper: PaperId
  /** Photos already taken. They can't be moved to a strip that is too short for them. */
  photoCount: number
  onFormatChange: (format: FormatId) => void
  onPaperChange: (paper: PaperId) => void
  onStartFresh: () => void
  onConfirm: () => void
}

export function FormatStep({
  format,
  paper,
  photoCount,
  onFormatChange,
  onPaperChange,
  onStartFresh,
  onConfirm,
}: FormatStepProps) {
  const paperColor = getPaper(paper).color

  return (
    <section aria-labelledby="format-heading">
      <StepHeading id="format-heading" step={1} title="Select format">
        Choose how many shots you want and the paper they print on.
      </StepHeading>

      {photoCount > 0 && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-muted px-4 py-3 text-sm">
          <p>
            You have {photoCount} {photoCount === 1 ? "photo" : "photos"} on your current strip. Formats too short to
            hold them are unavailable.
          </p>
          <Button variant="outline" size="sm" onClick={onStartFresh}>
            Clear photos and start fresh
          </Button>
        </div>
      )}

      <fieldset>
        <legend className="sr-only">Strip format</legend>
        <div className="grid gap-4 md:grid-cols-3 md:gap-6">
          {FORMATS.map((option) => (
            <label key={option.id} className={`${optionClass} flex gap-5 p-5 md:p-6`}>
              <input
                type="radio"
                name="format"
                value={option.id}
                checked={format === option.id}
                disabled={option.shots < photoCount}
                onChange={() => onFormatChange(option.id)}
                className="sr-only"
              />
              <span className="flex w-14 shrink-0 items-center justify-center" aria-hidden="true">
                <span
                  className="flex w-10 flex-col gap-0.5 p-1 pb-4 shadow-md ring-1 ring-black/10 transition-colors"
                  style={{ backgroundColor: paperColor }}
                >
                  {Array.from({ length: option.shots }, (_, i) => (
                    <MoodPhoto key={i} image={`strip-${i + 1}`} className="aspect-[5/6]" />
                  ))}
                </span>
              </span>
              <span className="flex flex-1 md:min-h-40 flex-col">
                <span className="font-display text-2xl font-bold">{option.name}</span>
                <span className="mt-1 text-sm text-muted-foreground">{option.description}</span>
                <span className="mt-3 flex justify-between gap-3 border-t pt-3 md:mt-auto text-sm">
                  <span>
                    <span className="block text-xs text-muted-foreground">Exposures</span>
                    <span className="font-semibold">{option.shots}</span>
                  </span>
                  <span>
                    <span className="block text-xs text-muted-foreground">Dimensions</span>
                    <span className="font-semibold">{option.dimensions}</span>
                  </span>
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-12 md:mt-16">
        <legend className="font-display text-xl font-bold">Paper stock</legend>
        <p className="mt-1 text-sm text-muted-foreground">This becomes the background of your strip.</p>
        <div className="mt-6 grid grid-cols-2 gap-3 md:mt-8 md:grid-cols-4 md:gap-6">
          {PAPERS.map((option) => (
            <label key={option.id} className={`${optionClass} flex items-center gap-3 p-3 md:p-4`}>
              <input
                type="radio"
                name="paper"
                value={option.id}
                checked={paper === option.id}
                onChange={() => onPaperChange(option.id)}
                className="sr-only"
              />
              <span
                className="block h-10 w-12 shrink-0 rounded-sm ring-1 ring-inset ring-black/10"
                style={{ backgroundColor: option.color }}
                aria-hidden="true"
              />
              <span className="text-sm font-medium">{option.name}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <StepActions>
        <Button variant="solid" onClick={onConfirm} className="h-12 w-full px-8 text-base has-[>svg]:px-8 sm:w-auto">
          Confirm and choose film
          <ArrowRight />
        </Button>
      </StepActions>
    </section>
  )
}
