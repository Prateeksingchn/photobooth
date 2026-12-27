'use client';

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/our-story", label: "Our Story" },
  { href: "/#scrapbook", label: "Scrapbook" },
];

export const Header = () => {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const links = NAV_LINKS.map(({ href, label }) => {
    const isCurrent = pathname === href;
    return (
      <Link
        key={href}
        href={href}
        aria-current={isCurrent ? "page" : undefined}
        onClick={() => setIsOpen(false)}
        className={`py-1 text-xs font-bold uppercase tracking-widest transition-colors hover:text-primary md:text-[10px] ${
          isCurrent
            ? "text-foreground underline decoration-2 underline-offset-8"
            : "text-muted-foreground"
        }`}
      >
        {label}
      </Link>
    );
  });

  return (
    <header className="site-header mb-10 sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-md md:mb-16">
      <div className="container flex h-16 items-center justify-between">
        <Link
          href="/"
          className="text-lg font-bold uppercase tracking-[0.2em] text-foreground transition-colors hover:text-primary"
        >
          Filmbooth
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-10 md:flex">
          {links}
          {pathname !== "/photobooth" && (
            <Button asChild variant="secondary" className="text-[10px] font-bold uppercase tracking-widest">
              <Link href="/photobooth">Open Studio</Link>
            </Button>
          )}
        </nav>

        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
          aria-controls="mobile-nav"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X /> : <Menu />}
        </Button>
      </div>

      {isOpen && (
        <nav id="mobile-nav" aria-label="Main" className="container flex flex-col items-start gap-4 border-t py-5 md:hidden">
          {links}
          {pathname !== "/photobooth" && (
            <Button asChild variant="secondary" className="w-full text-xs font-bold uppercase tracking-widest">
              <Link href="/photobooth">Open Studio</Link>
            </Button>
          )}
        </nav>
      )}
    </header>
  );
};
