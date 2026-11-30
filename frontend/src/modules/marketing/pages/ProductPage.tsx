import { motion } from "framer-motion";
import { Link } from "react-router-dom";

import { ATSFeature } from "../sections/ATSFeature";
import { Footer } from "../sections/Footer";
import { JoStory } from "../sections/JoStory";
import { Journey } from "../sections/Journey";
import { MentorshipFeature } from "../sections/MentorshipFeature";
import { Nav } from "../sections/Nav";
import { PsychometricsFeature } from "../sections/PsychometricsFeature";
import { VerifiedIdentity } from "../sections/VerifiedIdentity";

export function ProductPage() {
  return (
    <div className="bg-slate-50">
      <Nav />
      <main>
        <ProductIntro />
        <JoStory />
        <ATSFeature />
        <MentorshipFeature />
        <PsychometricsFeature />
        <VerifiedIdentity />
        <Journey />
      </main>
      <Footer />
    </div>
  );
}

function ProductIntro() {
  return (
    <section
      className="relative px-5 pb-12 pt-28 sm:px-6 sm:pb-16 sm:pt-36"
      style={{ backgroundColor: "#142B4F" }}
    >
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-3xl"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bridgeblue-300">
            Our product
          </p>
          <h1 className="mt-3 text-4xl font-semibold leading-[1.05] tracking-tight text-white sm:text-6xl">
            Five products. <span className="text-bridgeblue-300">One</span> verified
            ecosystem.
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-white/70">
            From agentic AI career guidance to evidence-backed identity — explore
            how each part of Bridgelyn turns ambition into proof.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 text-sm font-medium">
            <a
              href="#jo"
              className="rounded-full border border-white/20 px-4 py-2 text-white/80 transition hover:border-bridgeblue hover:text-white"
            >
              Jo · AI
            </a>
            <a
              href="#ats"
              className="rounded-full border border-white/20 px-4 py-2 text-white/80 transition hover:border-bridgeblue hover:text-white"
            >
              ATS intelligence
            </a>
            <a
              href="#mentorship"
              className="rounded-full border border-white/20 px-4 py-2 text-white/80 transition hover:border-bridgeblue hover:text-white"
            >
              Mentorship
            </a>
            <a
              href="#psychometrics"
              className="rounded-full border border-white/20 px-4 py-2 text-white/80 transition hover:border-bridgeblue hover:text-white"
            >
              Psychometrics
            </a>
            <a
              href="#verified"
              className="rounded-full border border-white/20 px-4 py-2 text-white/80 transition hover:border-bridgeblue hover:text-white"
            >
              Verified identity
            </a>
          </div>
          <div className="mt-8">
            <Link
              to="/register/student"
              className="inline-flex min-h-[44px] items-center rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-bridgeink transition hover:bg-white/90"
            >
              Get started
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
