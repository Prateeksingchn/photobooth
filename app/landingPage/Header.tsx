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
        className={`py-1 text-sm transition-colors hover:text-foreground ${
          isCurrent
            ? "font-medium text-foreground underline decoration-primary decoration-2 underline-offset-8"
            : "text-muted-foreground"
        }`}
      >
        {label}
      </Link>
    );
  });

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="relative h-8 w-8 rounded-lg bg-muted flex items-center justify-center">
            <span className="text-xl font-bold bg-gradient-to-r from-[#06b6d4] to-[#3b82f6] bg-clip-text text-transparent">
              S
            </span>
          </div>
          <span className="text-lg font-semibold text-foreground">
            SnapBooth
          </span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
          {links}
          {pathname !== "/photobooth" && (
            <Button asChild variant="secondary">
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
            <Button asChild variant="secondary" className="w-full">
              <Link href="/photobooth">Open Studio</Link>
            </Button>
          )}
        </nav>
      )}
    </header>
  );
};
