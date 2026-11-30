import { BigQuestions } from "../sections/BigQuestions";
import { CrewPillars } from "../sections/CrewPillars";
import { Footer } from "../sections/Footer";
import { GateHero } from "../sections/GateHero";
import { Nav } from "../sections/Nav";
import { PersonaCards } from "../sections/PersonaCards";
import { ProofWall } from "../sections/ProofWall";
import { SignYourPassport } from "../sections/SignYourPassport";
import { WhyItMatters } from "../sections/WhyItMatters";

/**
 * Home (ADR-025): a loud, dark, playful page for young India — the crew,
 * big questions, four superpowers, a passport you can sign, the proof wall —
 * on the Evergreen palette.
 */
export function MarketingHomePage() {
  return (
    <div className="bg-[#08160F]">
      <Nav tone="dark" />
      <main>
        <GateHero />
        <BigQuestions />
        <CrewPillars />
        <SignYourPassport />
        <ProofWall />
        <WhyItMatters />
        <PersonaCards />
      </main>
      <Footer />
    </div>
  );
}
