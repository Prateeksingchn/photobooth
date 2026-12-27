// What the pre-capture wizard offers.
//
// A strip is described by two independent choices:
//   format   -> how many shots are taken, and the size of the finished strip
//   paper    -> the strip's background colour, and the ink that reads on it
// Film stock is the filter baked into each shot as it is captured.

export type FilterType =
  | "normal"
  | "grayscale"
  | "sepia"
  | "invert"
  | "blur"
  | "vintage"
  | "noir"
  | "blueprint"
  | "popart"
  | "crossprocess"

export type FormatId = "duo" | "trio" | "classic"
export type PaperId = "white" | "black" | "ivory" | "blush"

export interface StripFormat {
  id: FormatId
  name: string
  description: string
  shots: 2 | 3 | 4
  dimensions: string
  /** Finished strip in pixels: 600 per inch */
  width: number
  height: number
}

export interface PaperStock {
  id: PaperId
  name: string
  color: string
  ink: string
  mutedInk: string
}

export interface FilmStock {
  value: FilterType
  name: string
  /** The plain filter name, as used in the in-booth picker */
  label: string
  iso: string
  description: string
  featured?: boolean
}

// Each exposure adds 2 inches of paper: a 5:6 photo and the gap under it (see strip-renderer.ts)
export const FORMATS: StripFormat[] = [
  {
    id: "duo",
    name: "The Duo",
    description: "Short and sweet. One for you, one for them.",
    shots: 2,
    dimensions: "2 × 5 in",
    width: 1200,
    height: 3000,
  },
  {
    id: "trio",
    name: "The Trio",
    description: "A beginning, a middle and a silly face.",
    shots: 3,
    dimensions: "2 × 7 in",
    width: 1200,
    height: 4200,
  },
  {
    id: "classic",
    name: "The Classic",
    description: "Four frames, just like the booth at the arcade.",
    shots: 4,
    dimensions: "2 × 9 in",
    width: 1200,
    height: 5400,
  },
]

export const PAPERS: PaperStock[] = [
  { id: "white", name: "Bright White", color: "#ffffff", ink: "#0f172a", mutedInk: "#64748b" },
  { id: "black", name: "Darkroom Black", color: "#141414", ink: "#f8fafc", mutedInk: "#a8b0bc" },
  { id: "ivory", name: "Old Ivory", color: "#f3ead7", ink: "#3b2f20", mutedInk: "#7a6a52" },
  { id: "blush", name: "Soft Blush", color: "#fbdfe6", ink: "#4a1f2c", mutedInk: "#8f5a69" },
]

export const FILMS: FilmStock[] = [
  {
    value: "noir",
    name: "Midnight",
    label: "Film Noir",
    iso: "ISO 1600",
    description: "Black and white with deep, dramatic shadows.",
    featured: true,
  },
  {
    value: "vintage",
    name: "Attic Find",
    label: "Vintage",
    iso: "ISO 200",
    description: "Faded and warm, like a print from an old album.",
    featured: true,
  },
  {
    value: "normal",
    name: "Daylight",
    label: "Normal",
    iso: "ISO 100",
    description: "True colour with nothing added.",
  },
  {
    value: "grayscale",
    name: "Newsprint",
    label: "Grayscale",
    iso: "ISO 400",
    description: "Soft, even black and white.",
  },
  {
    value: "sepia",
    name: "Tintype",
    label: "Sepia",
    iso: "ISO 50",
    description: "Brown tones from a much older camera.",
  },
  {
    value: "blur",
    name: "Daydream",
    label: "Blur",
    iso: "ISO 800",
    description: "Everything goes gently out of focus.",
  },
  {
    value: "invert",
    name: "Negative",
    label: "Invert",
    iso: "ISO 64",
    description: "The strip before it was ever printed.",
  },
  {
    value: "blueprint",
    name: "Ink Room",
    label: "Blueprint",
    iso: "ISO 25",
    description: "Nothing but deep, inky blue.",
  },
  {
    value: "popart",
    name: "Four Colour",
    label: "Pop Art",
    iso: "ISO 3200",
    description: "Loud red, blue, green and yellow quarters.",
  },
  {
    value: "crossprocess",
    name: "Corner Lab",
    label: "Cross Process",
    iso: "ISO 320",
    description: "Green and golden, from the wrong chemicals.",
  },
]

export interface BoothSetup {
  format: FormatId
  paper: PaperId
  film: FilterType
}

export const DEFAULT_SETUP: BoothSetup = { format: "classic", paper: "white", film: "normal" }

export const getFormat = (id: FormatId) => FORMATS.find((f) => f.id === id) ?? FORMATS[2]
export const getPaper = (id: PaperId) => PAPERS.find((p) => p.id === id) ?? PAPERS[0]
export const getFilm = (value: FilterType) => FILMS.find((f) => f.value === value) ?? FILMS[2]

/** Reads a saved setup, falling back to the default for anything missing or unknown */
export function parseSetup(saved: string | null): BoothSetup {
  try {
    const value = JSON.parse(saved ?? "{}") ?? {}
    return {
      format: FORMATS.some((f) => f.id === value.format) ? value.format : DEFAULT_SETUP.format,
      paper: PAPERS.some((p) => p.id === value.paper) ? value.paper : DEFAULT_SETUP.paper,
      film: FILMS.some((f) => f.value === value.film) ? value.film : DEFAULT_SETUP.film,
    }
  } catch {
    return DEFAULT_SETUP
  }
}
