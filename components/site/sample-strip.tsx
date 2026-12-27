import { MoodPhoto } from "@/components/site/mood-photo"
import { cn } from "@/lib/utils"

interface SampleStripProps {
  images: string[]
  paper: string
  ink: string
  caption: string
  className?: string
}

/** A decorative finished strip, built from the sample artwork in public/samples */
export function SampleStrip({ images, paper, ink, caption, className }: SampleStripProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("flex w-44 flex-col gap-2.5 p-3.5 shadow-2xl ring-1 ring-black/5", className)}
      style={{ backgroundColor: paper, color: ink }}
    >
      {images.map((name) => (
        <MoodPhoto key={name} image={name} />
      ))}
      <p className="pt-1 text-center font-marker text-sm">{caption}</p>
    </div>
  )
}
