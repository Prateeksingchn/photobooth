"use client"

import { useEffect, useState } from "react"

const START = 1184
const DRIFT_MS = 4000

/** Decorative only: there is no backend, so this number is made up. Replace it with a real count or remove it. */
export function OnlineBadge() {
  const [count, setCount] = useState(START)

  useEffect(() => {
    const id = setInterval(() => setCount((n) => n + Math.floor(Math.random() * 7) - 3), DRIFT_MS)
    return () => clearInterval(id)
  }, [])

  return (
    <p className="mt-10 inline-flex items-center gap-2.5 rounded-md bg-muted px-4 py-2 text-sm font-medium text-muted-foreground">
      <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
      <span className="tabular-nums">{count.toLocaleString("en-US")} users online now</span>
    </p>
  )
}
