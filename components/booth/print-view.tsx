"use client"

import { useEffect, useRef, useState } from "react"
import { Download, RotateCcw, Share2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CaptionForm } from "@/components/booth/caption-form"
import { FilmLoader } from "@/components/booth/film-loader"
import { studioButton } from "@/components/booth/studio-styles"
import { useToast } from "@/hooks/use-toast"
import type { PaperStock, StripFormat } from "@/lib/booth-options"
import { PRINT_SECONDS, SWISH_SECONDS, playChemicalSwish, playPrintingSound } from "@/lib/sound"
import { renderStrip, type CaptionInk } from "@/lib/strip-renderer"

interface PrintViewProps {
  photos: string[]
  format: StripFormat
  paper: PaperStock
  /** The loader is about to lift. Everything after it is light. */
  onDeveloped: () => void
  onStartOver: () => void
}

type PrintPhase = "developing" | "caption" | "rendering" | "print"

interface FinishedStrip {
  url: string
  fileName: string
}

/** Everything after the last photo: develop the film, write a note, then print the strip */
export function PrintView({ photos, format, paper, onDeveloped, onStartOver }: PrintViewProps) {
  const [phase, setPhase] = useState<PrintPhase>("developing")
  const [strip, setStrip] = useState<FinishedStrip | null>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const isMounted = useRef(false)
  const stopPrintingSound = useRef<() => void>(undefined)
  const { toast } = useToast()

  // Read through a ref so a parent render can't restart the timer
  const latestOnDeveloped = useRef(onDeveloped)
  useEffect(() => {
    latestOnDeveloped.current = onDeveloped
  })

  useEffect(() => {
    isMounted.current = true
    window.scrollTo(0, 0)
    return () => {
      isMounted.current = false
      stopPrintingSound.current?.()
    }
  }, [])

  useEffect(() => {
    const stopSwish = playChemicalSwish()
    const timer = setTimeout(() => {
      setPhase("caption")
      latestOnDeveloped.current()
    }, SWISH_SECONDS * 1000)
    return () => {
      clearTimeout(timer)
      stopSwish()
    }
  }, [])

  useEffect(() => {
    if (!strip) return
    // The form that had focus is gone
    headingRef.current?.focus({ preventScroll: true })
    return () => URL.revokeObjectURL(strip.url)
  }, [strip])

  // The note is part of the image, so the strip can't be drawn until it is confirmed
  const print = async (caption: string, ink: CaptionInk) => {
    if (phase !== "caption") return

    setPhase("rendering")
    try {
      const date = new Date()
      const blob = await renderStrip({ photos, format, paper, caption, ink, date })
      if (!isMounted.current) return
      setStrip({
        url: URL.createObjectURL(blob),
        fileName: `snapbooth-${date.toISOString().split("T")[0]}.jpg`,
      })
      setPhase("print")
    } catch (error) {
      console.error("Strip error:", error)
      if (!isMounted.current) return
      setPhase("caption")
      toast({
        title: "Printing failed",
        description: "There was an error creating your photo strip. Please try again.",
        variant: "destructive",
      })
    }
  }

  const share = () => {
    window.alert("Your strip is ready to share! Download it, then post it to Instagram yourself.")
  }

  return (
    // The dark studio theme ends with the loader, which fades out over the light page
    <div className={`mx-auto max-w-5xl ${phase === "developing" ? "studio" : ""}`} data-testid="print-view" data-phase={phase}>
      <FilmLoader isShowing={phase === "developing"} text="Developing Film..." />

      <h1 ref={headingRef} tabIndex={-1} className="font-display text-5xl font-bold outline-none md:text-6xl">
        {phase === "print" ? "Your strip" : "Sign your strip"}
      </h1>

      <div className="mt-8 flex flex-col items-center gap-8 md:flex-row md:items-start md:justify-center md:gap-16">
        {strip && (
          <div className="flex w-full max-w-sm flex-col gap-3 md:w-64">
            <Button asChild className={`h-12 justify-between px-4 ${studioButton}`}>
              <a href={strip.url} download={strip.fileName}>
                Download
                <Download />
              </a>
            </Button>
            <Button variant="outline" onClick={share} className={`h-12 justify-between px-4 ${studioButton}`}>
              Share
              <Share2 />
            </Button>
            <Button variant="ghost" onClick={onStartOver} className={`h-12 justify-between px-4 ${studioButton}`}>
              Start Over
              <RotateCcw />
            </Button>
          </div>
        )}

        {/* The slot. It hides whatever part of the strip hasn't come out yet. */}
        <div
          className={`overflow-hidden border-t-4 border-foreground ${strip ? "" : "w-full max-w-md pt-10"}`}
          data-testid="print-slot"
        >
          {strip ? (
            <img
              src={strip.url}
              width={format.width}
              height={format.height}
              alt={`Your ${format.shots}-photo strip on ${paper.name} paper`}
              // The outline keeps pale paper visible on the pale page.
              // Starting the sound from the slide itself keeps the two together
              onAnimationStart={() => {
                stopPrintingSound.current = playPrintingSound()
              }}
              className="strip-print block outline outline-1 -outline-offset-1 outline-black/10 h-auto max-h-[80vh] w-auto max-w-full"
              style={{ animationDuration: `${PRINT_SECONDS}s` }}
            />
          ) : (
            // Mounted once the loader lifts, so the input takes focus then
            phase !== "developing" && (
              <CaptionForm paper={paper} isPrinting={phase === "rendering"} onConfirm={print} />
            )
          )}
        </div>
      </div>
    </div>
  )
}
