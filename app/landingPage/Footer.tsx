import { SiteLinks } from "@/components/site/site-links"
import { CONTACT_LINKS, SOCIAL_LINKS } from "@/lib/site"

export const Footer = () => {
  return (
    <footer className="site-footer border-t bg-muted">
      <div className="container py-16 md:py-20">
        <div className="flex flex-col justify-between gap-10 md:flex-row">
          <div>
            <p className="text-lg font-semibold">Filmbooth</p>
            <p className="mt-1 text-sm text-muted-foreground">Small strips for big moments.</p>
          </div>
          <div className="flex gap-16 md:gap-24">
            <div>
              <h2 className="text-sm font-semibold">Social</h2>
              <SiteLinks links={SOCIAL_LINKS} />
            </div>
            <div>
              <h2 className="text-sm font-semibold">Contact</h2>
              <SiteLinks links={CONTACT_LINKS} />
            </div>
          </div>
        </div>
        <p className="mt-12 text-xs text-muted-foreground">© {new Date().getFullYear()} Filmbooth. All rights reserved.</p>
      </div>
    </footer>
  );
};
