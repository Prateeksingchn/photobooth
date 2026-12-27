"use client"

import { useEffect, useRef, type ReactNode } from "react"

interface StepHeadingProps {
  id: string
  step: number
  title: string
  children: ReactNode
}

/** Takes focus on arrival, so keyboard and screen reader users start at the top of each step */
export function StepHeading({ id, step, title, children }: StepHeadingProps) {
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [])

  return (
    <div className="mb-8">
      <p className="text-sm font-medium text-muted-foreground">Step {step} of 2</p>
      <h1 ref={headingRef} id={id} tabIndex={-1} className="mt-1 font-display text-4xl font-bold outline-none md:text-5xl">
        {title}
      </h1>
      <p className="mt-3 text-muted-foreground">{children}</p>
    </div>
  )
}
