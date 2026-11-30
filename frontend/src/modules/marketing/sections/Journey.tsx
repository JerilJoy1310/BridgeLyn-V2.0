import { motion } from "framer-motion";

import { Section } from "@bridgelyn/maya-kit";
import { fadeUp } from "@bridgelyn/maya-kit";

const steps = [
  {
    n: "01",
    title: "Create",
    body: "Share projects, articles, achievements, and ideas.",
  },
  {
    n: "02",
    title: "Grow",
    body: "Gain visibility and engagement. Build credibility.",
  },
  {
    n: "03",
    title: "Stand out",
    body: "Recognised by mentors, recruiters, and organisations.",
  },
  {
    n: "04",
    title: "Get discovered",
    body: "Your profile reaches opportunities across the globe.",
  },
  {
    n: "05",
    title: "Achieve",
    body: "Unlock internships, jobs, partnerships, and impact.",
  },
];

export function Journey() {
  return (
    <Section
      eyebrow="Your journey on Bridgelyn"
      title="Build. Showcase. Get recognised. Go global."
      intro="Five steps from your first project to globally visible verified talent."
      className="bg-white"
    >
      <div className="relative">
        <div
          className="absolute left-4 top-0 hidden h-full w-px bg-stone-200 sm:left-1/2 sm:top-6 sm:h-px sm:w-full sm:-translate-x-0 lg:block"
          aria-hidden
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((s) => (
            <motion.div
              key={s.n}
              variants={fadeUp}
              className="relative rounded-2xl border border-bridgecanvas-300 bg-white p-5 shadow-sm"
            >
              <span className="text-xs font-semibold tracking-[0.18em] text-bridgeaction">
                STEP {s.n}
              </span>
              <h3 className="mt-2 text-lg font-semibold text-bridgeink">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">{s.body}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </Section>
  );
}
