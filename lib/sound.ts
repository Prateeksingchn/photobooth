export const SOUND_STORAGE_KEY = "photobooth-sound"

/** Sound is on until someone turns it off in the studio */
export function isSoundEnabled() {
  return localStorage.getItem(SOUND_STORAGE_KEY) !== "false"
}

const TONES_HZ = [400, 300]
const TONE_SECONDS = 0.04
const PEAK_GAIN = 0.05

let audioContext: AudioContext | null = null

/** A quiet two-tone tick, like a soft shutter */
export function playShutterTick() {
  // Without a user gesture the browser holds audio back, and the tick would play late
  if (!isSoundEnabled() || !navigator.userActivation?.hasBeenActive) return

  audioContext ??= new AudioContext()
  const ctx = audioContext
  if (ctx.state === "suspended") ctx.resume().catch(() => {})

  TONES_HZ.forEach((frequency, i) => {
    const start = ctx.currentTime + i * TONE_SECONDS
    const end = start + TONE_SECONDS
    const oscillator = ctx.createOscillator()
    const gain = ctx.createGain()
    oscillator.type = "triangle"
    oscillator.frequency.value = frequency
    // Short ramps at both ends, so the tones don't click
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(PEAK_GAIN, start + 0.005)
    gain.gain.linearRampToValueAtTime(0, end)
    oscillator.connect(gain).connect(ctx.destination)
    oscillator.start(start)
    oscillator.stop(end)
  })
}
