"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { readout, studioButton } from "@/components/booth/studio-styles"
import type { PaperStock } from "@/lib/booth-options"
import { CAPTION_INKS, CAPTION_MAX_LENGTH, type CaptionInk } from "@/lib/strip-renderer"

interface CaptionFormProps {
  paper: PaperStock
  /** The note is confirmed and the strip is being drawn */
  isPrinting: boolean
  onConfirm: (caption: string, ink: CaptionInk) => void
}

/** Capital letters and spaces, no longer than the strip allows. Accented capitals count as letters. */
const toNote = (text: string) =>
  text.normalize("NFC").toUpperCase().replace(/[^\p{Lu} ]/gu, "").slice(0, CAPTION_MAX_LENGTH)

/** The note written under the last photo. Leaving it empty prints the strip without one. */
export function CaptionForm({ paper, isPrinting, onConfirm }: CaptionFormProps) {
  const [blackInk, whiteInk] = CAPTION_INKS
  const readableInk = paper.id === "black" ? whiteInk : blackInk
  const [caption, setCaption] = useState("")
  const [ink, setInk] = useState<CaptionInk>(readableInk)

  // Corrects the field directly and puts the cursor back. Left to React, it would jump to the end.
  const cleanUp = (input: HTMLInputElement) => {
    const note = toNote(input.value)
    if (note !== input.value) {
      const cursor = toNote(input.value.slice(0, input.selectionStart ?? input.value.length)).length
      input.value = note
      input.setSelectionRange(cursor, cursor)
    }
    setCaption(note)
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onConfirm(toNote(caption), ink)
      }}
      className="w-full border bg-card p-5"
      data-testid="caption-form"
    >
      <div className="mb-4 flex items-center justify-between gap-4">
        <label htmlFor="caption" className={readout}>Write a note</label>
        <fieldset className="flex gap-3">
          <legend className="sr-only">Ink color</legend>
          {CAPTION_INKS.map((option) => (
            <label
              key={option.id}
              title={option.name}
              className="block size-7 cursor-pointer rounded-full border-2 border-foreground/25 ring-offset-2 ring-offset-card has-[:checked]:ring-2 has-[:checked]:ring-primary has-[:focus-visible]:border-primary"
              style={{ backgroundColor: option.color }}
            >
              <input
                type="radio"
                name="ink"
                value={option.id}
                checked={ink.id === option.id}
                onChange={() => setInk(option)}
                className="sr-only"
              />
              <span className="sr-only">{option.name}</span>
            </label>
          ))}
        </fieldset>
      </div>

      {/* Mid grey, so both inks can be read while typing */}
      <input
        id="caption"
        type="text"
        value={caption}
        onChange={(e) => {
          // An accent or a phone keyboard's word is still being composed. It is cleaned up when it ends.
          if ((e.nativeEvent as InputEvent).isComposing) setCaption(e.target.value)
          else cleanUp(e.currentTarget)
        }}
        onCompositionEnd={(e) => cleanUp(e.currentTarget)}
        maxLength={CAPTION_MAX_LENGTH}
        placeholder="e.g. Paris with you"
        aria-describedby="caption-hint"
        autoCapitalize="characters"
        autoComplete="off"
        autoFocus
        className="w-full bg-[#8c8882] px-3 py-3 font-marker text-xl uppercase outline-none placeholder:text-current placeholder:opacity-50 focus:ring-2 focus:ring-primary"
        style={{ color: ink.color }}
      />
      <p id="caption-hint" className="mt-2 text-sm text-muted-foreground">Capital letters and spaces only.</p>
      <p role="status" className="mb-4 mt-1 min-h-5 text-sm text-muted-foreground">
        {ink.id !== readableInk.id && `${ink.name} is hard to see on ${paper.name} paper.`}
      </p>

      <Button type="submit" disabled={isPrinting} className={`h-12 w-full ${studioButton}`}>
        Sign &amp; Print
      </Button>
    </form>
  )
}
