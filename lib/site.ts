export interface SiteLink {
  label: string
  /** TODO(Prateek): fill in the missing ones. Links without an address show as plain text. */
  href: string | null
}

export const SOCIAL_LINKS: SiteLink[] = [
  { label: "GitHub", href: "https://github.com/Prateeksingchn/photobooth" },
  { label: "Instagram", href: null },
]

export const CONTACT_LINKS: SiteLink[] = [
  { label: "Email", href: null },
  { label: "Report a problem", href: "https://github.com/Prateeksingchn/photobooth/issues" },
]
