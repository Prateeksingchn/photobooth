import type { PaperStock, StripFormat } from "@/lib/booth-options"

export type TemplateId = "classic" | "modern" | "vintage" | "polaroid"

export const TEMPLATES: { id: TemplateId; name: string }[] = [
  { id: "classic", name: "Classic" },
  { id: "modern", name: "Modern" },
  { id: "vintage", name: "Vintage" },
  { id: "polaroid", name: "Polaroid" },
]

interface Rect {
  x: number
  y: number
  width: number
  height: number
}

interface StripLayout {
  width: number
  height: number
  cells: Rect[]
}

const HEADER_HEIGHT = 200
const STRIP_MARGIN = 100
const STRIP_GAP = 60
const SHEET_WIDTH = 2000
const SHEET_GAP = 60

/**
 * Works out where each photo goes. Classic, Vintage and Polaroid are strips at
 * the format's own size, with the photos sharing the height, so nothing can run
 * off the end. Modern is a two-column contact sheet that grows to fit.
 */
export function getStripLayout(template: TemplateId, format: StripFormat): StripLayout {
  const { shots } = format

  if (template === "modern") {
    const cellWidth = (SHEET_WIDTH - SHEET_GAP * 3) / 2
    const cellHeight = cellWidth * 0.75
    const cells: Rect[] = []
    let y = HEADER_HEIGHT

    // An odd first photo spans both columns instead of leaving a hole
    if (shots % 2 === 1) {
      const width = SHEET_WIDTH - SHEET_GAP * 2
      cells.push({ x: SHEET_GAP, y, width, height: width * 0.75 })
      y += width * 0.75 + SHEET_GAP
    }
    while (cells.length < shots) {
      cells.push({ x: SHEET_GAP, y, width: cellWidth, height: cellHeight })
      cells.push({ x: SHEET_GAP * 2 + cellWidth, y, width: cellWidth, height: cellHeight })
      y += cellHeight + SHEET_GAP
    }
    return { width: SHEET_WIDTH, height: Math.round(y), cells }
  }

  const available = format.height - HEADER_HEIGHT - STRIP_MARGIN - STRIP_GAP * (shots - 1)
  const height = available / shots
  return {
    width: format.width,
    height: format.height,
    cells: Array.from({ length: shots }, (_, i) => ({
      x: STRIP_MARGIN,
      y: HEADER_HEIGHT + i * (height + STRIP_GAP),
      width: format.width - STRIP_MARGIN * 2,
      height,
    })),
  }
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
async function resolveFont(variable: string, fallback: string) {
  const family = getComputedStyle(document.documentElement).getPropertyValue(variable).trim()
  if (!family) return fallback
  try {
    await document.fonts.load(`40px ${family}`)
  } catch {
    // The fallback is still drawable
  }
  return `${family}, ${fallback}`
}

interface RenderStripOptions {
  photos: string[]
  format: StripFormat
  paper: PaperStock
  template: TemplateId
  date: Date
}

/** Draws the finished strip. The on-screen preview and the download both use this. */
export async function renderStrip({ photos, format, paper, template, date }: RenderStripOptions) {
  const [images, displayFont, markerFont] = await Promise.all([
    Promise.all(photos.slice(0, format.shots).map(loadImage)),
    resolveFont("--font-display", "serif"),
    resolveFont("--font-marker", "cursive"),
  ])

  const layout = getStripLayout(template, format)
  const canvas = document.createElement("canvas")
  canvas.width = layout.width
  canvas.height = layout.height
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Canvas context not available")

  ctx.fillStyle = paper.color
  ctx.fillRect(0, 0, layout.width, layout.height)

  const headerFont = template === "vintage" ? displayFont : "system-ui, sans-serif"
  ctx.textAlign = "center"
  ctx.fillStyle = paper.ink
  ctx.font = `bold ${template === "vintage" ? 72 : 62}px ${headerFont}`
  ctx.fillText("SNAPBOOTH", layout.width / 2, 100)
  ctx.fillStyle = paper.mutedInk
  ctx.font = `400 28px ${headerFont}`
  ctx.fillText(date.toLocaleDateString(), layout.width / 2, 148)

  images.forEach((img, i) => {
    const cell = layout.cells[i]

    if (template === "polaroid") {
      ctx.save()
      ctx.shadowColor = "rgba(0, 0, 0, 0.22)"
      ctx.shadowBlur = 24
      ctx.shadowOffsetY = 8
      ctx.fillStyle = "#ffffff"
      ctx.fillRect(cell.x, cell.y, cell.width, cell.height)
      ctx.restore()

      drawCover(ctx, img, {
        x: cell.x + 36,
        y: cell.y + 36,
        width: cell.width - 72,
        height: cell.height - 36 - 96,
      })
      ctx.fillStyle = "#475569"
      ctx.font = `400 40px ${markerFont}`
      ctx.fillText(`Photo ${i + 1}`, cell.x + cell.width / 2, cell.y + cell.height - 34)
      return
    }

    ctx.save()
    if (template === "vintage") ctx.filter = "sepia(0.5)"
    if (template === "modern") {
      ctx.beginPath()
      ctx.roundRect(cell.x, cell.y, cell.width, cell.height, 28)
      ctx.clip()
    }
    drawCover(ctx, img, cell)
    ctx.restore()
  })

  return canvas
}
