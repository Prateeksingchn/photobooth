// What the booth says around each shot, and for how long.

/** Fades in and out before the countdown */
export const PRE_SHOT_MS = 1500
/** Fades in and out after the shutter, before the next shot starts */
export const POST_SHOT_MS = 1200

const PRE_SHOT = ["Strike a pose", "Hold it right there", "One more..."]
const LAST_SHOT = "Last one!"
const RETAKE = "Once more, with feeling"

const POST_SHOT = ["Beautiful.", "Gorgeous.", "Perfect."]
const STRIP_DONE = "Processing..."

interface Shot {
  /** Which frame of the strip this is, from 0 */
  index: number
  /** How many photos fill the strip */
  shotCount: number
  isRetake: boolean
}

export function getPreShotPrompt({ index, shotCount, isRetake }: Shot) {
  if (isRetake) return RETAKE
  if (index >= shotCount - 1) return LAST_SHOT
  return PRE_SHOT[index % PRE_SHOT.length]
}

export function getPostShotPrompt({ index, shotCount, isRetake }: Shot) {
  if (isRetake) return "Perfect."
  if (index >= shotCount - 1) return STRIP_DONE
  return POST_SHOT[index % POST_SHOT.length]
}
