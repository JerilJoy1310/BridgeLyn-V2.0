import { motion } from "framer-motion";
import { Check, X } from "lucide-react";

import { fadeUp } from "@bridgelyn/maya-kit";

const oldPlaybook = [
  "Followers & connections",
  "Viral posts",
  "Personal branding",
  "Endless content",
  "Who you know",
];

const bridgelynStandard = [
  "Verified skills",
  "Proof of work",
  "Real assessments",
  "Mentor validation",
  "Career outcomes",
];

export function IndustryShift() {
  return (
    <section className="relative overflow-hidden bg-white px-5 py-24 sm:px-6 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <motion.header
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-3xl text-center"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bridgeblue">
            The industry shift
          </p>
          <h2 className="mt-3 text-4xl font-semibold leading-[1.05] tracking-tight text-bridgeink sm:text-5xl">
            Professional networks build{" "}
            <span className="text-slate-400">visibility</span>.
            <br className="hidden sm:block" /> Bridgelyn builds{" "}
            <span className="text-bridgeblue">credibility</span>.
          </h2>
          <p className="mt-4 text-lg text-slate-600">
            One gets you seen. The other gets you trusted. Bridgelyn closes the
            missing half — with proof, not just presence.
          </p>
        </motion.header>

        <div className="mt-14 grid items-stretch gap-4 lg:grid-cols-[1fr_auto_1fr] lg:gap-0">
          {/* Old playbook — deliberately muted */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-60px" }}
            className="rounded-2xl border border-slate-200 bg-slate-50 p-7 lg:rounded-r-none"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
              The old playbook
            </p>
            <ul className="mt-6 space-y-4">
              {oldPlaybook.map((t) => (
                <li key={t} className="flex items-center gap-3 text-base text-slate-400">
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-500">
                    <X className="h-4 w-4" />
                  </span>
                  <span className="line-through decoration-slate-300">{t}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* VS badge bridges the two cards on desktop */}
          <div className="relative z-10 grid place-items-center py-1 lg:px-4">
            <span className="grid h-14 w-14 place-items-center rounded-full border border-slate-200 bg-white text-sm font-bold uppercase tracking-wider text-bridgeink shadow-xl">
              vs
            </span>
          </div>

          {/* Bridgelyn standard — the elevated focal point */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-60px" }}
            className="relative overflow-hidden rounded-2xl border border-bridgeblue/30 p-7 text-white shadow-2xl lg:rounded-l-none"
            style={{ backgroundColor: "#142B4F" }}
          >
            <div
              className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-bridgeblue/25 blur-3xl"
              aria-hidden
            />
            <p className="relative text-xs font-semibold uppercase tracking-[0.18em] text-bridgeblue-300">
              The Bridgelyn standard
            </p>
            <ul className="relative mt-6 space-y-4">
              {bridgelynStandard.map((b) => (
                <li key={b} className="flex items-center gap-3 text-base font-medium text-white">
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-bridgeblue text-white">
                    <Check className="h-4 w-4" />
                  </span>
                  {b}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mx-auto mt-10 max-w-2xl text-center text-base text-slate-500"
        >
          Recruiters don't hire a follower count. They hire proof —{" "}
          <span className="font-semibold text-bridgeink">that's what we measure.</span>
        </motion.p>
      </div>
    </section>
  );
}
