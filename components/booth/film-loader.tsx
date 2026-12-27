"use client"

import { useLayoutEffect, useState } from "react"
import { FilmReel } from "@/components/site/film-reel"

const IDLE_TEXT = "Winding..."
const FADE_MS = 400

interface FilmLoaderProps {
  isShowing: boolean
  text: string
}

/** Covers the whole view while the film is worked on. Keep it mounted, so it can fade out. */
export function FilmLoader({ isShowing, text }: FilmLoaderProps) {
  const [shownText, setShownText] = useState(IDLE_TEXT)

  // Before paint, so the idle text is never seen. It comes back only once the fade is over.
  useLayoutEffect(() => {
    if (isShowing) {
      setShownText(text)
      return
    }
    const timer = setTimeout(() => setShownText(IDLE_TEXT), FADE_MS)
    return () => clearTimeout(timer)
  }, [isShowing, text])

  return (
    <div
      role="status"
      data-testid="film-loader"
      data-showing={isShowing}
      className={`fixed inset-0 z-[150] bg-[#0b0a09] text-[#f4f4f2] ${
        isShowing ? "" : "pointer-events-none invisible opacity-0 [transition:opacity_400ms_ease-out,visibility_0s_400ms]"
      }`}
    >
      <div className="grain flex h-full flex-col items-center justify-center gap-6">
        <FilmReel />
        <p className="animate-loader-pulse font-display text-2xl font-semibold italic opacity-70 motion-reduce:animate-none">
          {shownText}
        </p>
      </div>
    </div>
  )
}
