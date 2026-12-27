import Link from "next/link";
import { Camera, Download, Film, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MoodPhoto } from "@/components/site/mood-photo";

const BADGES = ["No sign-up", "100% private", "No ads"];

export const TrustBand = () => (
  <div className="container">
    <ul className="flex flex-wrap justify-center gap-x-10 gap-y-2 border-y py-6 text-sm font-medium text-muted-foreground md:gap-x-16">
      {BADGES.map((badge) => (
        <li key={badge} className="flex items-center gap-3">
          <span className="h-1 w-1 rounded-full bg-current" aria-hidden="true" />
          {badge}
        </li>
      ))}
    </ul>
  </div>
);

const STEPS: { icon: LucideIcon; title: string; description: string }[] = [
  { icon: Camera, title: "Snap", description: "Strike a pose before the countdown hits zero." },
  { icon: Film, title: "Pick a style", description: "Ten film looks, four papers, three strip lengths." },
  { icon: Download, title: "Save", description: "Download the strip and send it to whoever blinked." },
];

export const HomeSteps = () => (
  <section className="container py-20 md:py-28">
    <h2 className="text-center text-3xl font-bold tracking-tight md:text-5xl">
      From pose to <em className="font-display text-primary">print</em>
    </h2>
    <ol className="mt-12 grid gap-4 md:mt-16 md:grid-cols-3 md:gap-6">
      {STEPS.map(({ icon: Icon, title, description }) => (
        <li key={title} className="rounded-lg border bg-card p-8 text-center">
          <Icon className="mx-auto h-9 w-9 text-foreground/70" strokeWidth={1.5} aria-hidden="true" />
          <h3 className="mt-5 text-xl font-semibold">{title}</h3>
          <p className="mt-2 text-muted-foreground">{description}</p>
        </li>
      ))}
    </ol>
  </section>
);

// Sample artwork, not real visitors. Swap these for real photos once people can submit them.
const SCRAPS = [
  { image: "scrap-1", alt: "Illustration of someone laughing", caption: "caught mid-laugh", position: "-rotate-6 md:translate-y-4" },
  { image: "scrap-2", alt: "Illustration of two friends side by side", caption: "partners in crime", position: "rotate-3 md:-translate-y-5" },
  { image: "scrap-3", alt: "Illustration of someone looking surprised", caption: "too soon!", position: "-rotate-2 md:translate-y-8" },
  { image: "scrap-4", alt: "Illustration of someone in a hat and sunglasses", caption: "very serious", position: "rotate-[5deg] md:translate-y-2" },
  { image: "scrap-5", alt: "Illustration of someone holding up two fingers", caption: "peace out", position: "-rotate-[4deg] md:-translate-y-2" },
  { image: "scrap-6", alt: "Illustration of two friends posing together", caption: "one for the fridge", position: "rotate-2 md:translate-y-6" },
];

export const Scrapbook = () => (
  <section id="scrapbook" className="scroll-mt-16 overflow-hidden bg-foreground text-background">
    <div className="container py-20 md:py-28">
      <div className="text-center">
        <h2 className="text-3xl font-bold tracking-tight md:text-5xl">
          The community <em className="font-display text-primary">scrapbook</em>
        </h2>
        <p className="mt-4 text-background/70">A wall for everyone’s best strips. These are sample prints for now.</p>
      </div>

      <ul className="mx-auto mt-14 grid max-w-5xl grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-10 md:gap-y-12">
        {SCRAPS.map(({ image, alt, caption, position }) => (
          <li key={image} className={`bg-white p-2.5 pb-3 text-[#1c1714] shadow-2xl md:p-4 ${position}`}>
            <MoodPhoto image={image} alt={alt} className="aspect-square" />
            <p className="mt-3 text-center font-marker text-sm md:text-lg">{caption}</p>
          </li>
        ))}
      </ul>

      <div className="mt-20 text-center">
        <h3 className="text-2xl font-semibold">There’s room for yours</h3>
        <p className="mx-auto mt-2 max-w-md text-background/70">
          Take a strip you love and hold on to it. When the wall opens for submissions, we’d like to see it here.
        </p>
        <Button asChild variant="secondary" className="mt-6 h-11 rounded-none px-6 font-bold">
          <Link href="/photobooth">Make a strip</Link>
        </Button>
      </div>
    </div>
  </section>
);

const TOOLS = [
  { href: "#about", label: "Photo strip maker" },
  { href: "#scrapbook", label: "Polaroid-style photo frames" },
  { href: "#privacy", label: "Private webcam camera" },
];

export const About = () => (
  <section id="about" className="container scroll-mt-16 py-20 md:py-28">
    <div className="mx-auto max-w-3xl">
      <h2 className="text-3xl font-bold tracking-tight md:text-4xl">A photo booth without the queue</h2>
      <div className="mt-6 space-y-4 text-lg leading-relaxed text-muted-foreground">
        <p>
          Filmbooth is a free photo booth that runs in your browser. It works with the camera you already have, so there
          is nothing to install and no coins to find.
        </p>
        <p>
          Choose a two, three or four-shot strip, a paper colour and a film look. The countdown does the rest, and you
          can retake any frame you don’t love.
        </p>
        <p>
          Use it for birthdays, long-distance dates, team calls, or a Tuesday that needs cheering up.
        </p>
      </div>

      <div className="mt-14 grid gap-10 border-t pt-10 md:grid-cols-2">
        <div>
          <h3 className="font-semibold">Free photo tools</h3>
          <ul className="mt-3 space-y-2">
            {TOOLS.map(({ href, label }) => (
              <li key={label}>
                <a href={href} className="underline decoration-primary decoration-2 underline-offset-4 hover:text-muted-foreground">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div id="privacy" className="scroll-mt-24">
          <h3 className="font-semibold">Your photos stay yours</h3>
          <p className="mt-3 text-muted-foreground">
            Every photo is taken, filtered and saved on your own device. We never upload them, and clearing your strip
            removes them from this browser.
          </p>
        </div>
      </div>
    </div>
  </section>
);
