import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import { JoMascot, Marquee, PersonAvatar } from "@bridgelyn/maya-kit";

const trustItems = [
  "580M Indians aged 5–24",
  "53,461 colleges",
  "1,409 universities",
  "70% skill-employable",
  "Only 17% hired",
  "India Skills Report 2026",
  "Verified by mentors, not pedigrees",
  "Built for the next 50M engineers",
];

type CrewMember = { key: string; label: string } & ({ seed: string; bg: string } | { jo: true });

const crew: CrewMember[] = [
  { key: "builders", label: "Builders", seed: "bl-20", bg: "#5EE39B" },
  { key: "mentors", label: "Mentors", seed: "bl-11", bg: "#FFC531" },
  { key: "jo", label: "Jo · AI", jo: true },
  { key: "recruiters", label: "Recruiters", seed: "bl-2", bg: "#B9A6FF" },
];

/**
 * Home gate (ADR-025): a loud, dark, grainy opening with the Bridgelyn crew —
 * builders, mentors, Jo and recruiters — bobbing in their team colours.
 */
export function GateHero() {
  const reduce = useReducedMotion();
  return (
    <section className="grain relative flex min-h-[100svh] flex-col overflow-hidden bg-[#08160F] text-white">
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-5 pb-12 pt-28 sm:px-6 sm:pt-32">
        <motion.p
          initial={{ opacity: 0, y: reduce ? 0 : 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-shout text-sm font-bold uppercase tracking-[0.14em] text-bridgeproof sm:text-base"
        >
          What's your proof?
        </motion.p>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25 }}
          className="mt-1 text-lg font-semibold italic text-bridgemuted-300"
        >
          Let's build it.
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: reduce ? 0 : 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6 max-w-5xl font-shout text-[2.35rem] font-extrabold uppercase leading-[0.98] tracking-[-0.03em] sm:text-6xl lg:text-[5.6rem]"
        >
          Talent is a <span className="text-bridgeproof">proof</span> problem.{" "}
          <span className="text-white/55">Not a pedigree one.</span>
        </motion.h1>

        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/75 sm:text-xl">
          Bridgelyn is the credibility layer for India's next 50 million engineers. Verified profiles. Agentic
          guidance. Real mentors. Evidence-based hiring.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Link
            to="/register/student"
            className="group inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-full bg-bridgeaction-300 px-7 text-base font-extrabold uppercase tracking-[0.04em] text-bridgeink transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bridgejo-300"
          >
            Get started — it's free
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
          </Link>
          <a
            href="#paradox"
            className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full border border-white/30 px-7 text-base font-extrabold uppercase tracking-[0.04em] text-white transition hover:border-white hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bridgejo-300"
          >
            Enter
            <ArrowDown className="h-4 w-4" aria-hidden />
          </a>
        </div>

        <ul aria-label="The Bridgelyn crew" className="mt-12 flex flex-wrap items-end gap-5 sm:gap-8">
          {crew.map((c, i) => (
            <motion.li
              key={c.key}
              animate={reduce ? undefined : { y: [0, -8, 0] }}
              transition={{ duration: 3.2, repeat: Infinity, delay: i * 0.35, ease: "easeInOut" }}
              className="flex flex-col items-center gap-2"
            >
              {"jo" in c ? <JoMascot size={84} /> : <PersonAvatar seed={c.seed} size={84} bg={c.bg} />}
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.1em] text-white">
                {c.label}
              </span>
            </motion.li>
          ))}
        </ul>
      </div>

      <div className="relative border-t border-white/10 py-4 text-white/70">
        <Marquee items={trustItems} />
      </div>
    </section>
  );
}
