// Shared looks for the studio's camera-readout style. Colours come from the dark
// palette in globals.css (html:has(.studio)).

/** Tracked monospace caps, like the text in a viewfinder */
export const readout = "font-mono text-xs uppercase tracking-[0.16em]"

export const studioButton = `rounded-none ${readout}`

export const studioTabsList = "h-auto rounded-none border bg-transparent p-0"

export const studioTab = `rounded-none border-b-2 border-transparent px-3 py-2.5 data-[state=active]:border-primary data-[state=active]:bg-white/5 data-[state=active]:shadow-none ${readout}`

/** Square switch: grey when off, red when on */
export const studioSwitch = "rounded-none [&>span]:rounded-none [&>span]:bg-white"
