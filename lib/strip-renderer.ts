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

const STRIP_MARGIN = 120
const STRIP_GAP = 48
/** Width to height. Every photo is cropped to this, whatever shape the camera gives. */
export const PHOTO_ASPECT = 5 / 6
const CAPTION_FONT_PX = 52
const ARCHIVE_FONT_PX = 28
const BRAND_FONT_PX = 116
const BRAND_FONT_STYLE = "italic 700"
const MONO_FONT = "ui-monospace, Consolas, monospace"
const STAMP = { text: "AUTHENTICATED", color: "#dc2626", width: 264, height: 62, fontPx: 26, tilt: -8 }

/** Works out where each photo goes. The paper left under the last one is the footer. */
function getPhotoCells({ shots, width }: StripFormat): Rect[] {
  const cellWidth = width - STRIP_MARGIN * 2
  const cellHeight = cellWidth / PHOTO_ASPECT
  return Array.from({ length: shots }, (_, i) => ({
    x: STRIP_MARGIN,
    y: STRIP_MARGIN + i * (cellHeight + STRIP_GAP),
    width: cellWidth,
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

/** The tilted red box over the end of the name */
function drawStamp(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate((STAMP.tilt * Math.PI) / 180)
  ctx.strokeStyle = STAMP.color
  ctx.lineWidth = 4
  ctx.strokeRect(-STAMP.width / 2, -STAMP.height / 2, STAMP.width, STAMP.height)
  ctx.fillStyle = STAMP.color
  ctx.font = `700 ${STAMP.fontPx}px ${MONO_FONT}`
  ctx.fillText(STAMP.text, 0, 0)
  ctx.restore()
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

  // Under the last photo: the note if there is one, the archive ID, then the stamped name
  const lastCell = cells[cells.length - 1]
  const footerTop = lastCell.y + lastCell.height
  // Without a note, the archive ID and name move up to stay centered in the footer
  const brandTop = footerTop + (note ? 230 : 180)
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"

  ctx.fillStyle = paper.mutedInk
  ctx.font = `400 ${ARCHIVE_FONT_PX}px ${MONO_FONT}`
  ctx.fillText(getArchiveId(date).toUpperCase(), width / 2, brandTop + ARCHIVE_FONT_PX / 2)

  ctx.fillStyle = paper.ink
  ctx.font = `${BRAND_FONT_STYLE} ${BRAND_FONT_PX}px ${brandFont}`
  ctx.fillText(BRAND_NAME, width / 2, brandTop + 112)
  drawStamp(ctx, width - 238, brandTop + 108)

  if (note) {
    const maxWidth = width - STRIP_MARGIN * 2
    ctx.fillStyle = ink.color
    ctx.font = `400 ${CAPTION_FONT_PX}px ${markerFont}`
    // A long note is written smaller, so it stays as wide as the photos
    const fit = Math.min(1, maxWidth / ctx.measureText(note).width)
    ctx.font = `400 ${CAPTION_FONT_PX * fit}px ${markerFont}`
    ctx.fillText(note, width / 2, footerTop + 155)
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Could not export the strip"))),
      "image/jpeg",
      1,
    )
  })
}
