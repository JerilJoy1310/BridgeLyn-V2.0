import { motion } from "framer-motion";

import { Section } from "@bridgelyn/maya-kit";
import { fadeUp } from "@bridgelyn/maya-kit";

interface Framework {
  name: string;
  meta: string;
  body: string;
  accent: string;
}

const frameworks: Framework[] = [
  {
    name: "Big Five",
    meta: "OCEAN · 5 factors",
    body: "Career fit signals across openness, conscientiousness, extraversion, agreeableness, neuroticism.",
    accent: "bg-bridgeteal text-bridgeink",
  },
  {
    name: "MBTI",
    meta: "Type Indicator",
    body: "16 types — team dynamics, work style, communication approach.",
    accent: "bg-bridgeblue text-white",
  },
  {
    name: "HEXACO",
    meta: "6 factors",
    body: "Adds Honesty-Humility to the Big Five for richer behavioural signal.",
    accent: "bg-bridgenavy text-white",
  },
  {
    name: "Hogan",
    meta: "Leadership",
    body: "Leadership potential, performance risk factors, core values alignment.",
    accent: "bg-bridgeblue-600 text-white",
  },
];

export function PsychometricsFeature() {
  return (
    <Section
      id="psychometrics"
      eyebrow="Psychometric & behavioural intelligence"
      title="Understand potential beyond technical skills."
      intro="Proven assessment frameworks produce personality insights, career compatibility, leadership potential, and team-fit reports."
      className="bg-slate-50"
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {frameworks.map((f) => (
          <motion.div
            key={f.name}
            variants={fadeUp}
            className="flex h-full flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div
              className={`inline-flex w-fit items-center rounded-md px-2 py-1 text-xs font-semibold tracking-wide ${f.accent}`}
            >
              {f.meta}
            </div>
            <h3 className="text-lg font-semibold text-bridgeink">{f.name}</h3>
            <p className="text-sm leading-relaxed text-slate-600">{f.body}</p>
          </motion.div>
        ))}
      </div>
    </Section>
  );
}
