'use client';

import Link from "next/link";
import { motion } from "framer-motion";

export const Header = () => {
  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border"
    >
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link 
          href="/" 
          className="flex items-center gap-2"
        >
          <div className="relative h-8 w-8 rounded-lg bg-muted flex items-center justify-center">
            <span className="text-xl font-bold bg-gradient-to-r from-[#06b6d4] to-[#3b82f6] bg-clip-text text-transparent">
              S
            </span>
          </div>
          <span className="text-lg font-semibold text-foreground">
            SnapBooth
          </span>
        </Link>

        <nav className="flex items-center gap-6">
          <Link 
            href="/features" 
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Features
          </Link>
          <Link 
            href="/gallery" 
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Gallery
          </Link>
          <Link
            href="/photobooth"
            className="px-4 py-2 rounded-lg bg-secondary hover:bg-secondary/80 text-secondary-foreground text-sm font-medium transition-colors"
          >
            Open Studio
          </Link>
        </nav>
      </div>
    </motion.header>
  );
};