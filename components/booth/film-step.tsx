"use client"

import { FILMS, type FilmStock, type FilterType } from "@/lib/booth-options"
import { Button } from "@/components/ui/button"
import { MoodPhoto } from "@/components/site/mood-photo"
import { StepActions, StepHeading } from "@/components/booth/step-heading"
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
      className="flex scroll-mb-24 cursor-pointer flex-col overflow-hidden rounded-lg border-2 border-border bg-card transition-colors hover:border-muted-foreground/40 has-[:checked]:border-primary has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2"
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
      <span className={`flex flex-col px-3 py-2 ${option.featured ? "" : "flex-1"}`}>
        <span className={`font-display font-bold leading-tight ${option.featured ? "text-xl" : "text-base"}`}>
          {option.name}
        </span>
        <span className="mt-0.5 text-xs leading-snug text-muted-foreground">{option.description}</span>
        <span className="mt-auto flex flex-wrap items-baseline justify-between gap-x-2 pt-1 text-[11px]">
          <span className="font-medium">{option.label}</span>
          <span className="font-mono text-muted-foreground">{option.iso}</span>
        </span>
      </span>
    </label>
  )

  return (
    <section aria-labelledby="film-heading">
      <StepHeading id="film-heading" step={2} title="Select film stock">
        Film sets the look of every shot. You can switch it between photos too.
      </StepHeading>

      {/* Side by side on wide screens, so the whole shelf fits without scrolling */}
      <fieldset className="grid gap-5 lg:grid-cols-[2fr_3fr]">
        <legend className="sr-only">Film stock</legend>
        <div className="flex flex-col">
          <h2 className="mb-2 text-sm font-semibold">House favourites</h2>
          <div className="grid flex-1 grid-cols-2 gap-3">{FILMS.filter((f) => f.featured).map(card)}</div>
        </div>
        <div>
          <h2 className="mb-2 text-sm font-semibold">The rest of the shelf</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{FILMS.filter((f) => !f.featured).map(card)}</div>
        </div>
      </fieldset>

      <StepActions>
        <Button
          variant="outline"
          onClick={onBack}
          aria-label="Back to format"
          className="h-12 px-4 text-base has-[>svg]:px-4 sm:px-6 sm:has-[>svg]:px-6"
        >
          <ArrowLeft />
          <span className="hidden sm:inline">Back to format</span>
        </Button>
        <Button variant="solid" onClick={onConfirm} className="h-12 flex-1 px-4 text-base sm:flex-none sm:px-10">
          Load film and enter the booth
        </Button>
      </StepActions>
    </section>
  )
}

/** Blueprint and Pop Art recolour pixels in ways CSS filters can't, so they use blended overlays */
function FilmPreview({ film, featured }: { film: FilterType; featured?: boolean }) {
  const usesOverlay = film === "blueprint" || film === "popart"

  return (
    <span
      className={`relative isolate block overflow-hidden bg-muted ${featured ? "aspect-[2/1] lg:aspect-auto lg:min-h-0 lg:flex-1" : "aspect-[2/1]"}`}
      aria-hidden="true"
    >
      {/* The film's own filter goes on the outside, so it develops the moody print */}
      <span className={`block h-full ${featured ? "lg:absolute lg:inset-0" : ""} ${usesOverlay ? "" : `filter-preview-${film}`}`}>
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
