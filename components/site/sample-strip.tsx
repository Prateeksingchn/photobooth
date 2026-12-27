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
        <img key={name} src={`/samples/${name}.svg`} alt="" width={800} height={600} className="block h-auto w-full" />
      ))}
      <p className="pt-1 text-center font-marker text-sm">{caption}</p>
    </div>
  )
}
