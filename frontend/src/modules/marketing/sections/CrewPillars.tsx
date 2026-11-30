import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

import { JoMascot, PersonAvatar } from "@bridgelyn/maya-kit";

type Pillar = {
  key: string;
  name: string;
  line: string;
  to: string;
  colour: string;
  tilt: string;
} & ({ seed: string } | { jo: true });

const pillars: Pillar[] = [
  {
    key: "jo",
    name: "Jo · AI",
    line: "Career roadmaps, résumé audits, skill gaps, mock interviews — all done, not just answered.",
    to: "/product#jo",
    colour: "#B9A6FF",
    tilt: "sm:-rotate-1",
    jo: true,
  },
  {
    key: "ats",
    name: "ATS score",
    line: "From rejection black-hole to recruiter-ready, with a score you can watch climb.",
    to: "/product#ats",
    colour: "#FFC531",
    tilt: "sm:rotate-1",
    seed: "bl-30",
  },
  {
    key: "mentors",
    name: "Mentors",
    line: "Verified mentors only. Identity, credentials and domain expertise checked before any session.",
    to: "/product#mentorship",
    colour: "#5EE39B",
    tilt: "sm:-rotate-1",
    seed: "bl-11",
  },
  {
    key: "hiring",
    name: "Verified hiring",
    line: "Recruiters search by evidence — XP, projects, endorsements, scores.",
    to: "/product#verified",
    colour: "#FFFFFF",
    tilt: "sm:rotate-1",
    seed: "bl-26",
  },
];

/** The four things Bridgelyn does, as bold colour cards with the crew on them. */
export function CrewPillars() {
  const reduce = useReducedMotion();
  return (
    <section id="product" className="grain relative bg-[#08160F] px-5 pb-24 text-white sm:px-6 sm:pb-32">
      <div className="mx-auto max-w-6xl">
        <h2 className="font-shout text-3xl font-extrabold uppercase leading-none tracking-[-0.02em] sm:text-5xl">
          One place. <span className="text-bridgeaction-300">Four superpowers.</span>
        </h2>
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((p, i) => (
            <motion.li
              key={p.key}
              initial={{ opacity: 0, y: reduce ? 0 : 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.45, delay: i * 0.07 }}
            >
              <Link
                to={p.to}
                className={`group flex h-full flex-col gap-5 rounded-3xl p-6 text-bridgeink transition hover:-translate-y-1 hover:rotate-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${p.tilt}`}
                style={{ backgroundColor: p.colour }}
              >
                <div className="flex items-start justify-between">
                  {"jo" in p ? (
                    <JoMascot size={72} />
                  ) : (
                    <PersonAvatar seed={p.seed} size={72} bg={p.colour === "#FFFFFF" ? "#EEF4F0" : "#FFFFFF"} />
                  )}
                  <ArrowUpRight className="h-6 w-6 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                </div>
                <h3 className="font-shout text-2xl font-extrabold uppercase leading-none tracking-[-0.02em]">{p.name}</h3>
                <p className="text-[15px] font-medium leading-relaxed text-bridgeink/80">{p.line}</p>
                <span className="mt-auto text-sm font-extrabold uppercase tracking-[0.06em]">Learn more</span>
              </Link>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
