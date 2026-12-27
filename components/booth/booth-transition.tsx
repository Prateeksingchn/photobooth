"use client"

import { useEffect, useRef, useState } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { useMediaQuery } from "@/hooks/use-media-query"

const CLOSE_MS = 500
const HOLD_MS = 500
const OPEN_MS = 700

// How far each panel draws back, as a percentage of its own width. The rest of it stays
// in view at the edge of the screen. The studio's side padding in globals.css clears it.
const OPEN_PERCENT = 92
const OPEN_PERCENT_MOBILE = 96

interface BoothTransitionProps {
  /** Called while the screen is fully covered, to swap what is behind it */
  onCovered: () => void
}

/** Two pleated curtains slide shut over the wizard, then draw back to frame the studio.
    They stay at the edges of the screen until this unmounts. The colours are fixed,
    because the theme goes from light to dark while they are shut. */
export function BoothTransition({ onCovered }: BoothTransitionProps) {
  const [phase, setPhase] = useState<"closed" | "opening" | "resting">("closed")
  const reduceMotion = useReducedMotion()
  const isMobile = useMediaQuery("(max-width: 639px)")

  // Read through a ref so a parent render can't restart the timers
  const latestOnCovered = useRef(onCovered)
  useEffect(() => {
    latestOnCovered.current = onCovered
  })

  useEffect(() => {
    const timers = [
      setTimeout(() => latestOnCovered.current(), CLOSE_MS),
      setTimeout(() => setPhase("opening"), CLOSE_MS + HOLD_MS),
      setTimeout(() => setPhase("resting"), CLOSE_MS + HOLD_MS + OPEN_MS),
    ]
    return () => timers.forEach(clearTimeout)
  }, [])

  const isClosed = phase === "closed"
  const openPercent = isMobile ? OPEN_PERCENT_MOBILE : OPEN_PERCENT

  const panel = (side: "left" | "right") => {
    const direction = side === "left" ? -1 : 1
    const open = `${direction * openPercent}%`
    const duration = (isClosed ? CLOSE_MS : OPEN_MS) / 1000

    // Reduced motion fades the closed curtains out, then back in at the edges
    return reduceMotion
      ? {
          initial: { opacity: 0, x: "0%" },
          animate: { opacity: phase === "opening" ? 0 : 1, x: phase === "resting" ? open : "0%" },
          transition: { duration: duration / 2, x: { duration: 0 } },
        }
      : {
          initial: { x: `${direction * 100}%` },
          animate: { x: isClosed ? "0%" : open },
          transition: { duration, ease: [0.65, 0, 0.35, 1] as const },
        }
  }

  return (
    <div
      className={`fixed inset-0 z-[60] overflow-hidden ${phase === "resting" ? "pointer-events-none" : ""}`}
      data-testid="booth-transition"
      data-phase={phase}
    >
      {/* One pixel wider than half, so no gap can show where they meet */}
      <motion.div {...panel("left")} className="curtain curtain-left absolute inset-y-0 left-0 w-[calc(50%+1px)]" />
      <motion.div {...panel("right")} className="curtain curtain-right absolute inset-y-0 right-0 w-1/2" />
      {phase !== "resting" && (
        <motion.p
          role="status"
          initial={{ opacity: 0 }}
          animate={{ opacity: isClosed ? 1 : 0 }}
          transition={{ duration: 0.25, delay: isClosed ? 0.35 : 0 }}
          className="absolute inset-0 flex items-center justify-center font-display text-4xl font-semibold italic text-[hsl(40_50%_96%)] md:text-6xl"
        >
          Step inside
        </motion.p>
      )}
    </div>
  )
}
