"use client"

import { useEffect, useState, type RefObject } from "react"
import { PHOTO_ASPECT } from "@/lib/strip-renderer"

/** The viewfinder is always 16:9, and the video covers it */
const VIEWFINDER_ASPECT = 16 / 9

/** How much of the viewfinder's width ends up on the strip */
function getKeptWidth(videoAspect: number) {
  // A video narrower than the viewfinder fills its width, a wider one fills its height
  return Math.min(1, PHOTO_ASPECT / Math.min(videoAspect, VIEWFINDER_ASPECT))
}

/**
 * Dims the sides of the picture that the strip crops off. The top and bottom never need it:
 * the strip keeps at least the full height of what the viewfinder shows.
 */
export function CropGuide({ videoRef }: { videoRef: RefObject<HTMLVideoElement | null> }) {
  const [videoAspect, setVideoAspect] = useState<number | null>(null)

  // Fires once the camera's size is known, and again if a phone is turned around
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    const measure = () => setVideoAspect(video.videoWidth ? video.videoWidth / video.videoHeight : null)
    measure()
    video.addEventListener("loadedmetadata", measure)
    video.addEventListener("resize", measure)
    return () => {
      video.removeEventListener("loadedmetadata", measure)
      video.removeEventListener("resize", measure)
    }
  }, [videoRef])

  const keptWidth = videoAspect ? getKeptWidth(videoAspect) : 1
  if (keptWidth === 1) return null

  const side = "absolute inset-y-0 bg-black/50"
  // The lines stop short of the readouts in the corners, so they don't run through the text
  const line = "absolute inset-y-9 w-px bg-white/70 sm:inset-y-14"
  const style = { width: `${((1 - keptWidth) / 2) * 100}%` }

  return (
    <div aria-hidden="true" data-testid="crop-guide" className="pointer-events-none absolute inset-0">
      <div className={`left-0 ${side}`} style={style}>
        <span className={`right-0 ${line}`} />
      </div>
      <div className={`right-0 ${side}`} style={style}>
        <span className={`left-0 ${line}`} />
      </div>
    </div>
  )
}
