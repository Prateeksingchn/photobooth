import { Aperture } from "lucide-react"

/** Decorative camera readouts over the live picture. Clicks pass through to the camera. */
export function ViewfinderHud({ filmName }: { filmName: string }) {
  return (
    <div
      aria-hidden="true"
      data-testid="viewfinder-hud"
      className="pointer-events-none absolute inset-0 z-[2] font-mono text-[9px] uppercase tracking-[0.12em] text-white/80 [text-shadow:0_1px_2px_rgb(0_0_0/0.9)] sm:text-[11px]"
    >
      {/* Darkens the edges, so the text stays readable over a bright picture */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_50%,rgb(0_0_0/0.6)_110%)]" />
      <span className="absolute left-3 top-3 sm:left-5 sm:top-5">Focus: Infinity</span>
      <div className="absolute bottom-3 left-3 flex items-center gap-2 sm:bottom-5 sm:left-5">
        <Aperture className="size-4 sm:size-6" strokeWidth={1.25} />
        <div>
          <p className="normal-case">35mm f/2.8</p>
          <p className="hidden text-[9px] text-white/70 sm:block">Metering: Center-weighted</p>
        </div>
      </div>
      <span className="absolute bottom-3 right-3 sm:bottom-5 sm:right-5">Film: {filmName}</span>
    </div>
  )
}
