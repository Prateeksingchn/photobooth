import { Header } from "./landingPage/Header";
import { Hero } from "./landingPage/Hero";
import { About, HomeSteps, Scrapbook, TrustBand } from "./landingPage/HomeSections";
import { Footer } from "./landingPage/Footer";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <TrustBand />
        <HomeSteps />
        <Scrapbook />
        <About />
      </main>
      <Footer />
    </>
  );
}
