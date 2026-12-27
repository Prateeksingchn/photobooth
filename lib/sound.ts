export const SOUND_STORAGE_KEY = "photobooth-sound"

/** Sound is on until someone turns it off in the studio */
export function isSoundEnabled() {
  return localStorage.getItem(SOUND_STORAGE_KEY) !== "false"
}

const TONES_HZ = [400, 300]
const TONE_SECONDS = 0.04
const PEAK_GAIN = 0.05

const BEEP_HZ = 800
const BEEP_PEAK_GAIN = 0.1
// Seconds from the start of the beep
const BEEP_PEAK_AT = 0.05
const BEEP_SILENT_AT = 0.15
const BEEP_STOP_AT = 0.2

let audioContext: AudioContext | null = null

/** Starting audio can stall the page for a moment. Do it before a sound has to be on time. */
export function prepareSound() {
  // Without a user gesture the browser holds audio back, and the sound would play late
  if (!isSoundEnabled() || !navigator.userActivation?.hasBeenActive) return null

  audioContext ??= new AudioContext()
  if (audioContext.state === "suspended") audioContext.resume().catch(() => {})
  return audioContext
}

/** A quiet two-tone tick, like a soft shutter */
export function playShutterTick() {
  const ctx = prepareSound()
  if (!ctx) return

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

/** One soft beep, the same for each number of the countdown */
export function playCountdownBeep() {
  const ctx = prepareSound()
  if (!ctx) return

  const start = ctx.currentTime
  const oscillator = ctx.createOscillator()
  const gain = ctx.createGain()
  oscillator.type = "sine"
  oscillator.frequency.value = BEEP_HZ
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(BEEP_PEAK_GAIN, start + BEEP_PEAK_AT)
  gain.gain.linearRampToValueAtTime(0, start + BEEP_SILENT_AT)
  oscillator.connect(gain).connect(ctx.destination)
  oscillator.start(start)
  oscillator.stop(start + BEEP_STOP_AT)
}

export const SWISH_SECONDS = 2
export const PRINT_SECONDS = 6

/** White noise through a low-pass filter. Shape the filter and the volume to make it a sound. */
function createNoise(ctx: AudioContext, seconds: number) {
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1

  const source = ctx.createBufferSource()
  const filter = ctx.createBiquadFilter()
  const gain = ctx.createGain()
  source.buffer = buffer
  filter.type = "lowpass"
  source.connect(filter).connect(gain).connect(ctx.destination)
  return { source, filter, gain }
}

/** Developer washing over the film: noise that opens up, then closes again. Returns a function that cuts it short. */
export function playChemicalSwish() {
  const ctx = prepareSound()
  if (!ctx) return () => {}

  const start = ctx.currentTime
  const end = start + SWISH_SECONDS
  const { source, filter, gain } = createNoise(ctx, SWISH_SECONDS)
  filter.frequency.setValueAtTime(200, start)
  filter.frequency.exponentialRampToValueAtTime(800, start + SWISH_SECONDS / 2)
  filter.frequency.exponentialRampToValueAtTime(200, end)
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(0.3, start + SWISH_SECONDS / 4)
  gain.gain.linearRampToValueAtTime(0.3, start + SWISH_SECONDS * 0.75)
  gain.gain.linearRampToValueAtTime(0, end)
  source.start(start)
  source.stop(end)
  return () => source.stop()
}

/** The printer running: a wavering motor hum over a low rumble. Returns a function that cuts it short. */
export function playPrintingSound() {
  const ctx = prepareSound()
  if (!ctx) return () => {}

  const start = ctx.currentTime
  const end = start + PRINT_SECONDS

  const motor = ctx.createOscillator()
  const motorGain = ctx.createGain()
  motor.type = "triangle"
  motor.frequency.setValueAtTime(60, start)
  for (let i = 1; i < PRINT_SECONDS * 10; i++) {
    motor.frequency.linearRampToValueAtTime(i % 2 ? 65 : 60, start + i / 10)
  }
  motorGain.gain.setValueAtTime(0, start)
  motorGain.gain.linearRampToValueAtTime(0.3, start + 0.05)
  motorGain.gain.linearRampToValueAtTime(0.5, start + PRINT_SECONDS / 2)
  motorGain.gain.linearRampToValueAtTime(0, end)
  motor.connect(motorGain).connect(ctx.destination)

  const rumble = createNoise(ctx, PRINT_SECONDS)
  rumble.filter.frequency.value = 800
  rumble.gain.gain.setValueAtTime(0, start)
  rumble.gain.gain.linearRampToValueAtTime(0.15, start + 0.5)
  rumble.gain.gain.linearRampToValueAtTime(0.15, end - 0.5)
  rumble.gain.gain.linearRampToValueAtTime(0, end)

  const sources = [motor, rumble.source]
  sources.forEach((source) => {
    source.start(start)
    source.stop(end)
  })
  return () => sources.forEach((source) => source.stop())
}
