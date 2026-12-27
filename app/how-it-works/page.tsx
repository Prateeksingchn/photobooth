import type { Metadata } from "next"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { MoodPhoto } from "@/components/site/mood-photo"
import { SampleStrip } from "@/components/site/sample-strip"
import { Header } from "../landingPage/Header"
import { Footer } from "../landingPage/Footer"

export const metadata: Metadata = {
  title: "How it works",
  description: "How Filmbooth turns your webcam into a photo booth, in three steps.",
}

const TERMS = ["Loaded by hand", "Lit by your lamp", "Developed in seconds", "Cut to size"]

const polaroid = (image: string, caption: string, rotation: string) => (
  <div aria-hidden="true" className={`mx-auto w-full max-w-sm bg-white p-4 shadow-2xl ring-1 ring-black/5 ${rotation}`}>
    <MoodPhoto image={image} />
    <p className="mt-3 text-center font-marker text-lg">{caption}</p>
  </div>
)

const STEPS = [
  {
    title: "Set up your strip",
    body: "Choose two, three or four shots and the paper they print on. Then load one of ten film stocks, from true colour to moody black and white.",
    visual: polaroid("scrap-4", "ready when you are", "-rotate-3"),
  },
  {
    title: "Hold that pose",
    body: "A three-second countdown runs before each shot, with a short breather in between. Prefer your own timing? Switch to manual and press the shutter yourself.",
    visual: polaroid("scrap-3", "3, 2, 1...", "rotate-3"),
  },
  {
    title: "Keep the good ones",
    body: "Sign it with a short note, watch it print, then download the strip as a high-quality image. It’s sized for printing at two inches wide.",
    visual: (
      <SampleStrip
        images={["strip-4", "strip-2", "strip-3"]}
        paper="#f3ead7"
        ink="#3b2f20"
        caption="keepers"
        className="mx-auto -rotate-2"
      />
    ),
  },
]

export default function HowItWorksPage() {
  return (
    <>
      <Header />
      <main className="overflow-hidden">
        <section className="container pb-16 pt-10 text-center md:pb-24 md:pt-12">
          <h1 className="text-5xl font-bold tracking-tight md:text-7xl">
            How the booth <em className="font-display text-primary">works</em>
          </h1>
          <p className="mx-auto mt-5 max-w-lg text-lg text-muted-foreground">
            It’s the booth you remember from the arcade, minus the curtain that never quite closed.
          </p>
        </section>

        <div className="border-y py-5">
          <ul className="sr-only">
            {TERMS.map((term) => (
              <li key={term}>{term}</li>
            ))}
          </ul>
          {/* Two identical halves, so sliding by half the width loops cleanly */}
          <div aria-hidden="true" className="flex w-max animate-marquee motion-reduce:animate-none">
            {Array.from({ length: 8 }, () => TERMS).flat().map((term, i) => (
              <span key={i} className="flex items-center whitespace-nowrap font-display text-xl font-semibold italic">
                {term}
                <span className="mx-8 h-1.5 w-1.5 rounded-full bg-primary" />
              </span>
            ))}
          </div>
        </div>

        <ol className="container space-y-24 py-20 md:space-y-32 md:py-28">
          {STEPS.map(({ title, body, visual }, i) => (
            <li key={title} className="mx-auto grid max-w-5xl items-center gap-12 md:grid-cols-2 md:gap-20">
              <div className={i % 2 === 1 ? "md:order-2" : ""}>
                <p className="font-display text-6xl font-semibold italic text-primary" aria-hidden="true">
                  {i + 1}
                </p>
                <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">{title}</h2>
                <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{body}</p>
              </div>
              {visual}
            </li>
          ))}
        </ol>

        <section className="bg-foreground text-background">
          <div className="container py-20 text-center">
            <h2 className="text-3xl font-bold tracking-tight md:text-5xl">The booth is free. Hop in.</h2>
            <p className="mt-4 text-background/70">A full strip takes less than a minute.</p>
            <Button asChild variant="secondary" className="mt-8 h-12 rounded-none px-8 text-base font-bold">
              <Link href="/photobooth">Step into the booth</Link>
            </Button>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
