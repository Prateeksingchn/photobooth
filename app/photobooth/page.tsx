import type { Metadata } from "next"
import PhotoBooth from "@/components/photo-booth"
import { Header } from "../landingPage/Header"
import { Footer } from "../landingPage/Footer"

export const metadata: Metadata = {
  title: "The booth",
  description: "Choose a strip format, paper and film, then take your photos.",
}

export default function PhotoBoothPage() {
  return (
    <>
      <Header />
      <main className="min-h-[80vh]">
        <PhotoBooth />
      </main>
      <Footer />
    </>
  )
}
