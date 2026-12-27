"use client"

import { useEffect, useRef, useState } from "react"
import { useMediaQuery } from "@/hooks/use-media-query"

const INTERACTIVE = "a, button, input, label, select, textarea"

/** Replaces the native cursor for mouse users on wide screens. See .has-custom-cursor in globals.css. */
export function CustomCursor() {
  const isEnabled = useMediaQuery("(hover: hover) and (pointer: fine) and (min-width: 769px)")
  return isEnabled ? <Cursor /> : null
}

function Cursor() {
  const cursorRef = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(false)
  const [isHovering, setIsHovering] = useState(false)

  useEffect(() => {
    const root = document.documentElement
    root.classList.add("has-custom-cursor")

    // Written straight to the element, so the position never waits for a render
    const onMove = (e: MouseEvent) => {
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`
      }
      setIsVisible(true)
    }
    const onOver = (e: MouseEvent) => setIsHovering(e.target instanceof Element && e.target.closest(INTERACTIVE) !== null)
    const onOut = () => setIsHovering(false)
    const onLeave = () => setIsVisible(false)

    window.addEventListener("mousemove", onMove, { passive: true })
    document.addEventListener("mouseover", onOver)
    document.addEventListener("mouseout", onOut)
    root.addEventListener("mouseleave", onLeave)
    return () => {
      root.classList.remove("has-custom-cursor")
      window.removeEventListener("mousemove", onMove)
      document.removeEventListener("mouseover", onOver)
      document.removeEventListener("mouseout", onOut)
      root.removeEventListener("mouseleave", onLeave)
    }
  }, [])

  // The blend mode has to sit on the outer element: its transform isolates anything inside it
  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      data-testid="custom-cursor"
      className={`pointer-events-none fixed left-0 top-0 z-[2147483647] mix-blend-difference ${isVisible ? "" : "invisible"}`}
    >
      <div
        className={`-translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white transition-[width,height,background-color] duration-300 ease-out ${
          isHovering ? "h-12 w-12 bg-transparent" : "h-3.5 w-3.5 bg-white"
        }`}
      />
    </div>
  )
}
