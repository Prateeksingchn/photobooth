import type { SiteLink } from "@/lib/site"

export function SiteLinks({ links }: { links: SiteLink[] }) {
  return (
    <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
      {links.map(({ label, href }) => (
        <li key={label}>
          {href ? (
            <a href={href} className="underline-offset-4 hover:text-foreground hover:underline">
              {label}
            </a>
          ) : (
            <span>{label} (coming soon)</span>
          )}
        </li>
      ))}
    </ul>
  )
}
