"use client"

import { Button } from "@/components/ui/button"
import { Download, RefreshCw, Pencil, Loader2 } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { StripPrint } from "@/components/booth/strip-print"
import { readout, studioButton, studioTab, studioTabsList } from "@/components/booth/studio-styles"
import type { PaperStock, StripFormat } from "@/lib/booth-options"
import { TEMPLATES, getStripLayout, renderStrip, type TemplateId } from "@/lib/strip-renderer"

interface PhotoStripProps {
  photos: string[]
  format: StripFormat
  paper: PaperStock
  /** The strip was just completed, so feed it out instead of showing it at once */
  isPrinting: boolean
  onPrinted: () => void
  onDownload: (template: TemplateId) => void
  onReset: () => void
  onRetake: (index: number) => void
}

export function PhotoStrip({ photos, format, paper, isPrinting, onPrinted, onDownload, onReset, onRetake }: PhotoStripProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateId>("classic")
  const [isRendering, setIsRendering] = useState<boolean>(false)
  const [hasPreview, setHasPreview] = useState<boolean>(false)
  const [isDownloading, setIsDownloading] = useState<boolean>(false)

  const shotCount = format.shots
  const missing = shotCount - photos.length
  const isComplete = missing <= 0
  const layout = getStripLayout(selectedTemplate, format)

  // Preview the exact strip that will be downloaded
  useEffect(() => {
    if (!isComplete) return

    let cancelled = false
    setIsRendering(true)
    renderStrip({ photos, format, paper, template: selectedTemplate, date: new Date() })
      .then((strip) => {
        const canvas = canvasRef.current
        if (cancelled || !canvas) return
        canvas.width = strip.width
        canvas.height = strip.height
        canvas.getContext("2d")?.drawImage(strip, 0, 0)
        setHasPreview(true)
      })
      .catch((error) => console.error("Preview error:", error))
      .finally(() => {
        if (!cancelled) setIsRendering(false)
      })

    return () => {
      cancelled = true
    }
  }, [photos, format, paper, selectedTemplate, isComplete])

  const handleDownload = () => {
    onDownload(selectedTemplate)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-3xl font-bold">Your Photo Strip</h2>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={onReset} className={`h-10 ${studioButton}`}>
            <RefreshCw />
            New Strip
          </Button>
          <Button onClick={handleDownload} disabled={!isComplete || isDownloading} className={`h-10 ${studioButton}`}>
            {isDownloading ? (
              <>
                <Loader2 className="animate-spin" />
                Downloading...
              </>
            ) : (
              <>
                <Download />
                Download Strip
              </>
            )}
          </Button>
        </div>
      </div>

      {photos.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed rounded-lg">
          <h3 className={`text-sm ${readout}`}>No Photos Yet</h3>
          <p className="text-muted-foreground mt-2">Take some photos to create your photo strip!</p>
        </div>
      ) : !isComplete ? (
        <div className="text-center py-12 border-2 border-dashed rounded-lg">
          <h3 className={`text-sm ${readout}`}>Photo Strip Incomplete</h3>
          <p className="text-muted-foreground mt-2">
            Take {missing} more photo{missing > 1 ? "s" : ""} to complete your strip!
          </p>
          <div className="flex overflow-x-auto gap-2 p-4 justify-center">
            {photos.map((photo, index) => (
              <div key={index} className="relative group">
                <img
                  src={photo || "/placeholder.svg"}
                  alt={`Photo ${index + 1}`}
                  className="h-24 object-cover rounded-md border"
                />
                <Button
                  variant="secondary"
                  size="icon"
                  aria-label={`Retake photo ${index + 1}`}
                  className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity"
                  onClick={() => onRetake(index)}
                >
                  <Pencil className="h-3 w-3" />
                </Button>
              </div>
            ))}
            {Array.from({ length: missing }).map((_, index) => (
              <div
                key={`empty-${index}`}
                className="h-24 w-32 bg-muted rounded-md border flex items-center justify-center"
              >
                <span className={`text-muted-foreground ${readout}`}>Empty</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <Tabs value={selectedTemplate} onValueChange={(value) => setSelectedTemplate(value as TemplateId)}>
            <TabsList className={`mb-4 grid w-full grid-cols-2 sm:grid-cols-4 ${studioTabsList}`}>
              {TEMPLATES.map((template) => (
                <TabsTrigger key={template.id} value={template.id} className={studioTab}>
                  {template.name}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <div className="min-h-[400px] flex items-center justify-center relative">
            <AnimatePresence>
              {isRendering && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm z-10"
                >
                  <div className="text-center">
                    <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
                    <p className="mt-4 text-muted-foreground">Developing photos...</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <StripPrint
              printing={isPrinting}
              ready={hasPreview}
              frameTops={layout.cells.map((cell) => cell.y / layout.height)}
              onPrinted={onPrinted}
            >
              <canvas
                ref={canvasRef}
                role="img"
                aria-label={`Your ${shotCount}-photo strip on ${paper.name} paper`}
                className="block max-h-[80vh] max-w-full shadow-lg ring-1 ring-white/20"
              />
            </StripPrint>
          </div>

          <p className={`text-center text-muted-foreground ${readout}`}>
            {selectedTemplate === "modern" ? "Contact sheet" : `${format.dimensions} strip`}, {layout.width} × {layout.height} px
          </p>

          <div
            className="mx-auto mt-4 grid max-w-3xl gap-2"
            style={{ gridTemplateColumns: `repeat(${shotCount}, minmax(0, 1fr))` }}
          >
            {photos.map((photo, index) => (
              <div key={index} className="relative group">
                <img
                  src={photo || "/placeholder.svg"}
                  alt={`Photo ${index + 1}`}
                  className="aspect-[4/3] object-cover rounded-md border"
                />
                <Button
                  variant="secondary"
                  size="icon"
                  aria-label={`Retake photo ${index + 1}`}
                  className="absolute top-2 right-2 h-8 w-8 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity"
                  onClick={() => onRetake(index)}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

