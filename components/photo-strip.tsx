"use client"

import { Button } from "@/components/ui/button"
import { RefreshCw, Pencil } from "lucide-react"
import { readout, studioButton } from "@/components/booth/studio-styles"

interface PhotoStripProps {
  photos: string[]
  shotCount: number
  onReset: () => void
  onRetake: (index: number) => void
}

/** The photos taken so far. A full strip moves on to the print view. */
export function PhotoStrip({ photos, shotCount, onReset, onRetake }: PhotoStripProps) {
  const missing = Math.max(0, shotCount - photos.length)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-3xl font-bold">Your Photo Strip</h2>
        <Button variant="outline" onClick={onReset} className={`h-10 ${studioButton}`}>
          <RefreshCw />
          New Strip
        </Button>
      </div>

      {photos.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed rounded-lg">
          <h3 className={`text-sm ${readout}`}>No Photos Yet</h3>
          <p className="text-muted-foreground mt-2">Take some photos to create your photo strip!</p>
        </div>
      ) : (
        <div className="text-center py-12 border-2 border-dashed rounded-lg">
          <h3 className={`text-sm ${readout}`}>{missing > 0 ? "Photo Strip Incomplete" : "Photo Strip Full"}</h3>
          <p className="text-muted-foreground mt-2">
            {missing > 0
              ? `Take ${missing} more photo${missing > 1 ? "s" : ""} to complete your strip!`
              : "Getting it ready to print..."}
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
      )}
    </div>
  )
}

