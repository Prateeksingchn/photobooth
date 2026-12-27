import type { Metadata } from 'next'
import { Toaster } from '@/components/ui/toaster'
import { CustomCursor } from '@/components/site/custom-cursor'
import { PageLoader } from '@/components/site/page-loader'
import './globals.css'
import { Permanent_Marker, Playfair_Display } from "next/font/google";

const display = Playfair_Display({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-display',
});

const marker = Permanent_Marker({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-marker',
});

export const metadata: Metadata = {
  title: {
    default: 'Filmbooth: a photo booth in your browser',
    template: '%s | Filmbooth',
  },
  description: 'Take a photo strip with your webcam, pick a film look and save it. No sign-up, and your photos stay on your device.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${display.variable} ${marker.variable}`}>
      <body>
        {children}
        <Toaster />
        <PageLoader />
        <noscript>
          <style>{'.page-loader { display: none; }'}</style>
        </noscript>
        <CustomCursor />
      </body>
    </html>
  )
}
