import { Footer } from "../sections/Footer";
import { BigQuestions } from "../sections/BigQuestions";
import { Hero } from "../sections/Hero";
import { ImpactNumbers } from "../sections/ImpactNumbers";
import { IndustryShift } from "../sections/IndustryShift";
import { Nav } from "../sections/Nav";
import { PersonaCards } from "../sections/PersonaCards";
import { PillarsBento } from "../sections/PillarsBento";
import { StudentRoad } from "../sections/StudentRoad";
import { TalentParadoxDark } from "../sections/TalentParadoxDark";

export function MarketingHomePage() {
  return (
    <div className="bg-bridgecanvas">
      <Nav />
      <main>
        {/* The problem first (the big questions), then the hero answers it. */}
        <BigQuestions />
        <Hero />
        <StudentRoad />
        <TalentParadoxDark />
        <PillarsBento />
        <IndustryShift />
        <ImpactNumbers />
        <PersonaCards />
      </main>
      <Footer />
    </div>
  );
}
