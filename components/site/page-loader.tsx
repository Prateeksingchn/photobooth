"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { usePathname } from "next/navigation"
import { FilmReel } from "@/components/site/film-reel"
import { playShutterTick } from "@/lib/sound"

const MIN_SHOW_MS = 200
// Uncovers the page if a navigation is abandoned or never finishes
const MAX_SHOW_MS = 10_000

/** Covers the page from the first paint until it has loaded, and again while moving between pages */
export function PageLoader() {
  const pathname = usePathname()
  const [isShowing, setIsShowing] = useState(true)
  const currentPath = useRef(pathname)
  const shownAt = useRef(0)
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const show = useCallback(() => {
    clearTimeout(hideTimer.current)
    shownAt.current = performance.now()
    setIsShowing(true)
    hideTimer.current = setTimeout(() => setIsShowing(false), MAX_SHOW_MS)
  }, [])

  const hide = useCallback(() => {
    clearTimeout(hideTimer.current)
    const remaining = MIN_SHOW_MS - (performance.now() - shownAt.current)
    hideTimer.current = setTimeout(() => setIsShowing(false), Math.max(0, remaining))
  }, [])

  // Initial load
  useEffect(() => {
    show()
    if (document.readyState === "complete") hide()
    else window.addEventListener("load", hide, { once: true })
    return () => {
      window.removeEventListener("load", hide)
      clearTimeout(hideTimer.current)
    }
  }, [show, hide])

  // A navigation has finished once the new path is on screen
  useEffect(() => {
    if (currentPath.current === pathname) return
    currentPath.current = pathname
    hide()
  }, [pathname, hide])

  // Navigations are only observed here. The links and the browser still do the work.
  useEffect(() => {
    const start = (path: string) => {
      if (path === currentPath.current) return
      show()
      playShutterTick()
    }

    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const link = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>("a[href]") : null
      if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download")) return
      if (link.origin === window.location.origin) start(link.pathname)
    }
    const onPopState = () => start(window.location.pathname)

    // Capture, so the loader is up before the router starts swapping pages
    document.addEventListener("click", onClick, true)
    window.addEventListener("popstate", onPopState, true)
    return () => {
      document.removeEventListener("click", onClick, true)
      window.removeEventListener("popstate", onPopState, true)
    }
  }, [show])

  return (
    <div
      role="status"
      data-testid="page-loader"
      data-showing={isShowing}
      className={`page-loader fixed inset-0 z-[200] bg-[#f4f4f2] ${
        isShowing ? "" : "pointer-events-none invisible opacity-0 [transition:opacity_400ms_ease-out,visibility_0s_400ms]"
      }`}
    >
      <div className="grain flex h-full flex-col items-center justify-center gap-6 text-[#111111]">
        <FilmReel />
        <p className="animate-loader-pulse font-display text-2xl font-semibold italic opacity-70 motion-reduce:animate-none">
          Loading
        </p>
      </div>
    </div>
  )
}
