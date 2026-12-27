"use client"

import { FILMS, type FilmStock, type FilterType } from "@/lib/booth-options"
import { Button } from "@/components/ui/button"
import { MoodPhoto } from "@/components/site/mood-photo"
import { StepHeading } from "@/components/booth/step-heading"
import { ArrowLeft } from "lucide-react"

interface FilmStepProps {
  film: FilterType
  onFilmChange: (film: FilterType) => void
  onBack: () => void
  onConfirm: () => void
}

export function FilmStep({ film, onFilmChange, onBack, onConfirm }: FilmStepProps) {
  const card = (option: FilmStock) => (
    <label
      key={option.value}
      className="flex cursor-pointer flex-col overflow-hidden rounded-lg border-2 border-border bg-card transition-colors hover:border-muted-foreground/40 has-[:checked]:border-primary has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2"
    >
      <input
        type="radio"
        name="film"
        value={option.value}
        checked={film === option.value}
        onChange={() => onFilmChange(option.value)}
        className="sr-only"
      />
      <FilmPreview film={option.value} featured={option.featured} />
      <span className="flex flex-1 flex-col p-4">
        <span className="flex items-baseline justify-between gap-3">
          <span className={`font-display font-bold ${option.featured ? "text-2xl" : "text-xl"}`}>{option.name}</span>
          <span className="shrink-0 font-mono text-xs text-muted-foreground">{option.iso}</span>
        </span>
        <span className="mt-1 text-sm text-muted-foreground">{option.description}</span>
        <span className="mt-auto pt-3 text-xs font-medium">{option.label} filter</span>
      </span>
    </label>
  )

  return (
    <section aria-labelledby="film-heading">
      <StepHeading id="film-heading" step={2} title="Select film stock">
        Film sets the look of every shot. You can switch it between photos too.
      </StepHeading>

      <fieldset>
        <legend className="sr-only">Film stock</legend>
        <h2 className="mb-4 text-lg font-semibold">House favourites</h2>
        <div className="grid gap-4 sm:grid-cols-2 md:gap-6">{FILMS.filter((f) => f.featured).map(card)}</div>
        <h2 className="mb-4 mt-10 text-lg font-semibold">The rest of the shelf</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FILMS.filter((f) => !f.featured).map(card)}
        </div>
      </fieldset>

      <div className="mt-10 flex flex-col-reverse justify-center gap-3 sm:flex-row">
        <Button variant="outline" onClick={onBack} className="h-12 px-6 text-base has-[>svg]:px-6">
          <ArrowLeft />
          Back to format
        </Button>
        <Button variant="solid" onClick={onConfirm} className="h-12 px-10 text-base">
          Load film and enter the booth
        </Button>
      </div>
    </section>
  )
}

/** Blueprint and Pop Art recolour pixels in ways CSS filters can't, so they use blended overlays */
function FilmPreview({ film, featured }: { film: FilterType; featured?: boolean }) {
  const usesOverlay = film === "blueprint" || film === "popart"

  return (
    <span
      className={`relative isolate block overflow-hidden bg-muted ${featured ? "aspect-[2/1]" : "aspect-[4/3]"}`}
      aria-hidden="true"
    >
      {/* The film's own filter goes on the outside, so it develops the moody print */}
      <span className={`block h-full ${usesOverlay ? "" : `filter-preview-${film}`}`}>
        <MoodPhoto image="scrap-2" className="mood-photo-film aspect-auto h-full" />
      </span>
      {film === "blueprint" && <span className="absolute inset-0 bg-[#00f] mix-blend-multiply" />}
      {film === "popart" && (
        <span className="absolute inset-0 grid grid-cols-2 mix-blend-multiply">
          <span className="bg-[#ff5555]" />
          <span className="bg-[#5555ff]" />
          <span className="bg-[#55ff55]" />
          <span className="bg-[#ffff6a]" />
        </span>
      )}
    </span>
  )
}
