import { Footer } from "../components/layout/Footer";
import { Header } from "../components/layout/Header";
import { Audience } from "../components/sections/Audience";
import { ClosingBand } from "../components/sections/ClosingBand";
import { Hero } from "../components/sections/Hero";
import { HowItWorks } from "../components/sections/HowItWorks";
import { Outputs } from "../components/sections/Outputs";
import { Trust } from "../components/sections/Trust";
import { VagueWords } from "../components/sections/VagueWords";

export function Landing() {
  return (
    <div className="min-h-screen flex flex-col bg-paper text-ink">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Header />

      <main id="main-content" className="flex-1">
        <Hero />
        <VagueWords />
        <HowItWorks />
        <Outputs />
        <Audience />
        <Trust />
        <ClosingBand />
      </main>

      <Footer />
    </div>
  );
}
