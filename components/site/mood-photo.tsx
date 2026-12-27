import { cn } from "@/lib/utils"

interface MoodPhotoProps {
  /** File name in public/samples, without the extension */
  image: string
  alt?: string
  /** Applied to the frame. Size and crop the photo from here. */
  className?: string
}

/** Sample artwork treated to look like an old black and white print. See .mood-photo in globals.css. */
export function MoodPhoto({ image, alt = "", className }: MoodPhotoProps) {
  return (
    <span className={cn("mood-photo aspect-[4/3] w-full", className)}>
      <img src={`/samples/${image}.svg`} alt={alt} width={800} height={600} className="h-full w-full object-cover" />
    </span>
  )
}
