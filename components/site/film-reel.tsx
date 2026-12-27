const SPOKE_ANGLES = [0, 60, 120, 180, 240, 300]

/** The slowly turning reel shown on loaders */
export function FilmReel() {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="h-16 w-16 animate-[spin_3s_linear_infinite] motion-reduce:animate-none"
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="30" />
      <circle cx="32" cy="32" r="8" />
      {SPOKE_ANGLES.map((angle) => (
        <line key={angle} x1="32" y1="24" x2="32" y2="2" transform={`rotate(${angle} 32 32)`} />
      ))}
    </svg>
  )
}
