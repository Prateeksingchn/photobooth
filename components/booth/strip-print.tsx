"use client"

import { useState, type ReactNode } from "react"
import { motion, useReducedMotion } from "framer-motion"

const FEED_S = 0.4
const PAUSE_S = 0.3

interface StripPrintProps {
  /** Feed the strip out of the slot. When false it is simply shown. */
  printing: boolean
  /** The strip has been drawn, so there is something to print */
  ready: boolean
  /** Where each photo starts, from 0 (top of the strip) to 1 (bottom) */
  frameTops: number[]
  onPrinted: () => void
  children: ReactNode
}

/** Feeds the finished strip out of a slot one photo at a time, pausing after each */
export function StripPrint({ printing, ready, frameTops, onPrinted, children }: StripPrintProps) {
  const reduceMotion = useReducedMotion()

  // Fixed for the whole print, so parent renders can't restart it
  const [feed] = useState(() => {
    // The strip leaves the slot bottom first. The last stop shows all of it.
    const stops = [...frameTops.slice(1).reverse(), 0]
    const duration = stops.length * (FEED_S + PAUSE_S) - PAUSE_S
    const y = ["-100%"]
    const times = [0]
    stops.forEach((top, i) => {
      const start = i * (FEED_S + PAUSE_S)
      if (i > 0) {
        y.push(y[y.length - 1])
        times.push(start / duration)
      }
      y.push(`${-top * 100}%`)
      times.push(Math.min(1, (start + FEED_S) / duration))
    })
    return { y, transition: { duration, times, ease: "easeOut" as const } }
  })

  const hidden = reduceMotion ? { opacity: 0 } : { y: "-100%" }
  const shown = reduceMotion ? { opacity: 1 } : { y: "0%" }
  const print = reduceMotion ? shown : { y: feed.y }

  return (
    <div
      className={`max-w-full ${printing ? "overflow-hidden border-t-4 border-foreground" : "border-t-4 border-transparent"}`}
      data-testid="strip-print"
      data-printing={printing}
    >
      <motion.div
        initial={printing ? hidden : false}
        animate={!printing ? shown : ready ? print : hidden}
        transition={!printing ? { duration: 0 } : reduceMotion ? { duration: 0.4 } : feed.transition}
        onAnimationComplete={() => {
          if (printing && ready) onPrinted()
        }}
      >
        {children}
      </motion.div>
    </div>
  )
}
