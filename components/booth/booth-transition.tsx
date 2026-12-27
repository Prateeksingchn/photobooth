"use client"

import { useEffect, useRef, useState } from "react"
import { motion, useReducedMotion } from "framer-motion"

const CLOSE_MS = 500
const HOLD_MS = 500
const OPEN_MS = 700

interface BoothTransitionProps {
  /** Called while the screen is fully covered, to swap what is behind it */
  onCovered: () => void
  onDone: () => void
}

/** Two dark panels slide shut over the wizard, then part to reveal the camera. The colours
    are fixed, because the theme goes from light to dark while the panels are shut. */
export function BoothTransition({ onCovered, onDone }: BoothTransitionProps) {
  const [isOpening, setIsOpening] = useState(false)
  const reduceMotion = useReducedMotion()

  // Read through a ref so a parent render can't restart the timers
  const callbacks = useRef({ onCovered, onDone })
  useEffect(() => {
    callbacks.current = { onCovered, onDone }
  })

  useEffect(() => {
    const timers = [
      setTimeout(() => callbacks.current.onCovered(), CLOSE_MS),
      setTimeout(() => setIsOpening(true), CLOSE_MS + HOLD_MS),
      setTimeout(() => callbacks.current.onDone(), CLOSE_MS + HOLD_MS + OPEN_MS),
    ]
    return () => timers.forEach(clearTimeout)
  }, [])

  const transition = { duration: (isOpening ? OPEN_MS : CLOSE_MS) / 1000, ease: [0.65, 0, 0.35, 1] as const }
  const panel = (offscreen: string) =>
    reduceMotion
      ? { initial: { opacity: 0 }, animate: { opacity: isOpening ? 0 : 1 } }
      : { initial: { x: offscreen }, animate: { x: isOpening ? offscreen : "0%" } }

  return (
    <div className="fixed inset-0 z-[60] overflow-hidden" data-testid="booth-transition">
      <motion.div
        {...panel("-100%")}
        transition={transition}
        className="absolute inset-y-0 left-0 w-[calc(50%+1px)] border-r border-white/10 bg-[hsl(20_14%_7%)]"
      />
      <motion.div
        {...panel("100%")}
        transition={transition}
        className="absolute inset-y-0 right-0 w-1/2 border-l border-white/10 bg-[hsl(20_14%_7%)]"
      />
      <motion.p
        role="status"
        initial={{ opacity: 0 }}
        animate={{ opacity: isOpening ? 0 : 1 }}
        transition={{ duration: 0.25, delay: isOpening ? 0 : 0.35 }}
        className="absolute inset-0 flex items-center justify-center font-display text-4xl font-semibold italic text-[hsl(40_50%_96%)] md:text-6xl"
      >
        Step inside
      </motion.p>
    </div>
  )
}
