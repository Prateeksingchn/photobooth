'use client';

import { useState, useEffect } from "react";
import { Header } from "./landingPage/Header";
import { Hero } from "./landingPage/Hero";
import { Features } from "./landingPage/Features";

export default function Home() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return (
    <main className="min-h-screen bg-background text-foreground overflow-hidden">
      <Header />
      <Hero />
      <Features />
    </main>
  );
}
