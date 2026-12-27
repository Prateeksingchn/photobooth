import type { PaperStock, StripFormat } from "@/lib/booth-options"

const BRAND_NAME = "Filmbooth"

export const CAPTION_MAX_LENGTH = 45

/** What the caption is written with */
export const CAPTION_INKS = [
  { id: "black", name: "Black ink", color: "#111111" },
  { id: "white", name: "White ink", color: "#ffffff" },
] as const

export type CaptionInk = (typeof CAPTION_INKS)[number]

interface Rect {
  x: number
  y: number
  width: number
  height: number
}

const STRIP_MARGIN = 100
const STRIP_GAP = 60
// Under the last photo: the note if there is one, the archive ID, then the name
const FOOTER_HEIGHT = 340
const CAPTION_FONT_PX = 52
const ARCHIVE_FONT_PX = 28
const BRAND_FONT_PX = 116
const BRAND_FONT_STYLE = "italic 700"

/** Works out where each photo goes. They share the height, so nothing can run off the end. */
function getPhotoCells({ shots, width, height }: StripFormat): Rect[] {
  const available = height - STRIP_MARGIN - FOOTER_HEIGHT - STRIP_GAP * (shots - 1)
  const cellHeight = available / shots
  return Array.from({ length: shots }, (_, i) => ({
    x: STRIP_MARGIN,
    y: STRIP_MARGIN + i * (cellHeight + STRIP_GAP),
    width: width - STRIP_MARGIN * 2,
    height: cellHeight,
  }))
}

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error("Could not load a photo for the strip"))
    img.src = src
  })

/** Fills the cell, trimming whichever edges don't fit */
function drawCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, cell: Rect) {
  const scale = Math.max(cell.width / img.width, cell.height / img.height)
  const width = cell.width / scale
  const height = cell.height / scale
  ctx.drawImage(
    img,
    (img.width - width) / 2,
    (img.height - height) / 2,
    width,
    height,
    cell.x,
    cell.y,
    cell.width,
    cell.height,
  )
}

/** next/font generates the family name, so read it from the variable set in the layout */
async function resolveFont(variable: string, fallback: string, style = "400") {
  const family = getComputedStyle(document.documentElement).getPropertyValue(variable).trim()
  if (!family) return fallback
  try {
    await document.fonts.load(`${style} 40px ${family}`)
  } catch {
    // The fallback is still drawable
  }
  return `${family}, ${fallback}`
}

/** Made from when the strip was printed, e.g. "Archive ID 20260214-1830" */
function getArchiveId(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0")
  const day = `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`
  return `Archive ID ${day}-${pad(date.getHours())}${pad(date.getMinutes())}`
}

interface RenderStripOptions {
  photos: string[]
  format: StripFormat
  paper: PaperStock
  /** Nothing is written when this is blank */
  caption: string
  ink: CaptionInk
  date: Date
}

/** Draws the finished strip as one JPEG. The print on screen and the download are this same image. */
export async function renderStrip({ photos, format, paper, caption, ink, date }: RenderStripOptions): Promise<Blob> {
  const note = caption.trim()
  const [images, markerFont, brandFont] = await Promise.all([
    Promise.all(photos.slice(0, format.shots).map(loadImage)),
    resolveFont("--font-marker", "cursive"),
    resolveFont("--font-display", "serif", BRAND_FONT_STYLE),
  ])

  const { width, height } = format
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Canvas context not available")

  ctx.fillStyle = paper.color
  ctx.fillRect(0, 0, width, height)

  const cells = getPhotoCells(format)
  images.forEach((img, i) => drawCover(ctx, img, cells[i]))

  const footerTop = height - FOOTER_HEIGHT
  // Without a note, the archive ID and name move up to stay centered in the footer
  const brandTop = footerTop + (note ? 118 : 80)
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"

  ctx.fillStyle = paper.mutedInk
  ctx.font = `400 ${ARCHIVE_FONT_PX}px ui-monospace, Consolas, monospace`
  ctx.fillText(getArchiveId(date).toUpperCase(), width / 2, brandTop + ARCHIVE_FONT_PX / 2)

  ctx.fillStyle = paper.ink
  ctx.font = `${BRAND_FONT_STYLE} ${BRAND_FONT_PX}px ${brandFont}`
  ctx.fillText(BRAND_NAME, width / 2, brandTop + 112)

  if (note) {
    const maxWidth = width - STRIP_MARGIN * 2
    ctx.fillStyle = ink.color
    ctx.font = `400 ${CAPTION_FONT_PX}px ${markerFont}`
    // A long note is written smaller, so it stays as wide as the photos
    const fit = Math.min(1, maxWidth / ctx.measureText(note).width)
    ctx.font = `400 ${CAPTION_FONT_PX * fit}px ${markerFont}`
    ctx.fillText(note, width / 2, footerTop + 60)
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Could not export the strip"))),
      "image/jpeg",
      1,
    )
  })
}
