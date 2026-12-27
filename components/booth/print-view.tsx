"use client"

import { useEffect, useRef, useState } from "react"
import { Download, RotateCcw, Share2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CaptionForm } from "@/components/booth/caption-form"
import { FilmLoader } from "@/components/booth/film-loader"
import { readout, studioButton } from "@/components/booth/studio-styles"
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
  date: Date
}

/** Day, month and year where the visitor is. toISOString would give the UTC day. */
const localDateParts = (date: Date) =>
  [date.getDate(), date.getMonth() + 1, date.getFullYear()].map((n) => String(n).padStart(2, "0"))

/** Everything after the last photo: develop the film, write a note, then print the strip */
export function PrintView({ photos, format, paper, onDeveloped, onStartOver }: PrintViewProps) {
  const [phase, setPhase] = useState<PrintPhase>("developing")
  const [strip, setStrip] = useState<FinishedStrip | null>(null)
  const [openedAt] = useState(() => new Date())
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
        fileName: `filmbooth-${localDateParts(date).reverse().join("-")}.jpg`,
        date,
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
    <div
      className={`mx-auto max-w-[61.5rem] ${phase === "developing" ? "studio" : "strip-page"}`}
      data-testid="print-view"
      data-phase={phase}
    >
      <FilmLoader isShowing={phase === "developing"} text="Developing Film..." />

      <h1 ref={headingRef} tabIndex={-1} className="font-display text-5xl font-bold outline-none md:text-6xl">
        Your strip
      </h1>

      <div className="mt-10 flex flex-col items-center gap-10 md:mt-14 md:flex-row md:items-start md:justify-center md:gap-20 lg:gap-32">
        {/* On phones the wrapper dissolves, so the strip can sit between the buttons and the note.
            On wider screens it follows the long strip down the page. */}
        <div className="contents md:sticky md:top-10 md:block md:w-64 md:shrink-0 md:space-y-10">
          <div className="order-1 flex w-full max-w-sm flex-col gap-3">
            {strip ? (
              <Button asChild className={`h-12 justify-between px-4 ${studioButton}`}>
                <a href={strip.url} download={strip.fileName}>
                  Download
                  <Download />
                </a>
              </Button>
            ) : (
              <Button disabled className={`h-12 justify-between px-4 ${studioButton}`}>
                Download
                <Download />
              </Button>
            )}
            <Button variant="outline" onClick={share} disabled={!strip} className={`h-12 justify-between px-4 ${studioButton}`}>
              Share
              <Share2 />
            </Button>
            <Button variant="ghost" onClick={onStartOver} className={`h-12 justify-between px-4 ${studioButton}`}>
              Start Over
              <RotateCcw />
            </Button>
          </div>

          <div className="order-3 w-full max-w-sm">
            <figure className="border bg-card p-5" data-testid="editors-note">
              <h2 className={`text-muted-foreground ${readout}`}>Editor&apos;s Note</h2>
              <blockquote className="mt-4 border-l-2 border-primary pl-4 font-display text-lg italic leading-relaxed">
                &ldquo;The grain is not an imperfection; it is the physical architecture of the memory. This strip
                captures the stillness of the process.&rdquo;
              </blockquote>
              <figcaption className={`mt-4 pl-[18px] ${readout}`}>— ARCHIVIST 01</figcaption>
            </figure>
            <div className={`mt-4 space-y-1 text-muted-foreground ${readout}`} data-testid="strip-metadata">
              <p>CAPTURED: {localDateParts(strip?.date ?? openedAt).join(".")}</p>
              <p>FORMAT: DIGITAL</p>
            </div>
          </div>
        </div>

        {/* The slot. The note is written here, then the strip comes out of it. It hides whatever
            part of the strip hasn't come out yet. */}
        <div
          className="order-2 w-full max-w-[37.5rem] overflow-hidden border-t-4 border-foreground"
          data-testid="print-slot"
        >
          {strip ? (
            <img
              src={strip.url}
              width={format.width}
              height={format.height}
              alt={`Your ${format.shots}-photo strip on ${paper.name} paper`}
              // Shown at up to half its native width.
              // The outline keeps pale paper visible on the pale page.
              // Starting the sound from the slide itself keeps the two together
              onAnimationStart={() => {
                stopPrintingSound.current = playPrintingSound()
              }}
              className="strip-print block outline outline-1 -outline-offset-1 outline-black/10 h-auto w-full"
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
