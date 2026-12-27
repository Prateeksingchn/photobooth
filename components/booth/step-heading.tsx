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
    <div className="mb-8 md:mb-12">
      <p className="text-sm font-medium text-muted-foreground">Step {step} of 2</p>
      <h1 ref={headingRef} id={id} tabIndex={-1} className="mt-1 font-display text-3xl font-bold outline-none md:text-4xl">
        {title}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">{children}</p>
    </div>
  )
}

/** Holds a step's main button. It sticks to the bottom of the screen, so it can be reached without scrolling. */
export function StepActions({ children }: { children: ReactNode }) {
  return (
    <div
      className="sticky bottom-0 z-10 mt-10 flex md:mt-12 justify-center gap-3 border-t bg-background/95 py-3 backdrop-blur-sm"
      data-testid="step-actions"
    >
      {children}
    </div>
  )
}
