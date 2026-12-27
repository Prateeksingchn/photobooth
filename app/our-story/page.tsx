import type { Metadata } from "next"
import { Hand, Lock } from "lucide-react"
import { SiteLinks } from "@/components/site/site-links"
import { CONTACT_LINKS, SOCIAL_LINKS } from "@/lib/site"
import { Header } from "../landingPage/Header"
import { Footer } from "../landingPage/Footer"

export const metadata: Metadata = {
  title: "Our story",
  description: "Why Filmbooth exists and what it cares about.",
}

const HIGHLIGHTS = [
  {
    icon: Hand,
    title: "Made to feel tactile",
    body: "Paper stocks, film names and a proper countdown. The choices are small and physical, like the real thing.",
  },
  {
    icon: Lock,
    title: "Private from the start",
    body: "There are no accounts and no uploads. Your photos are made on your device, and they stay there.",
  },
]

export default function OurStoryPage() {
  return (
    <>
      <Header />
      <main className="container pb-16 pt-10 md:pb-24 md:pt-12">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-5xl font-bold tracking-tight md:text-7xl">
            A small booth with <em className="font-display text-primary">a soft spot for strips</em>
          </h1>
          <div className="mt-10 space-y-5 text-lg leading-relaxed text-muted-foreground">
            <p>
              Phones hold thousands of photos that nobody looks at twice. A photo strip is different. You get a few
              frames, no time to think, and something worth sticking on the fridge.
            </p>
            <p>
              Filmbooth brings that to the browser. It keeps the parts that make a booth fun, like the countdown and the
              silly third frame, and leaves out the queue.
            </p>
          </div>

          {/* TODO(Prateek): replace this block with a short note about yourself, or delete it */}
          <div className="mt-10 rounded-lg border-2 border-dashed p-6">
            <h2 className="font-semibold">Placeholder: about the maker</h2>
            <p className="mt-1 text-muted-foreground">
              Prateek, add a sentence or two here about who you are and why you built this.
            </p>
          </div>

          <div className="mt-16 grid gap-4 md:grid-cols-2 md:gap-6">
            {HIGHLIGHTS.map(({ icon: Icon, title, body }) => (
              <div key={title} className="rounded-lg border bg-card p-7">
                <Icon className="h-7 w-7 text-primary" strokeWidth={1.5} aria-hidden="true" />
                <h2 className="mt-4 text-xl font-semibold">{title}</h2>
                <p className="mt-2 text-muted-foreground">{body}</p>
              </div>
            ))}
          </div>

          <div className="mt-16 grid gap-10 border-t pt-10 sm:grid-cols-[2fr_1fr_1fr]">
            <div>
              <h2 className="text-sm font-semibold">Credits</h2>
              <p className="mt-3 max-w-xs text-sm text-muted-foreground">
                Built with Next.js, Tailwind CSS and Framer Motion. Icons by Lucide. Type set in Playfair Display and
                Permanent Marker.
              </p>
            </div>
            <div>
              <h2 className="text-sm font-semibold">Follow</h2>
              <SiteLinks links={SOCIAL_LINKS} />
            </div>
            <div>
              <h2 className="text-sm font-semibold">Contact</h2>
              <SiteLinks links={CONTACT_LINKS} />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
