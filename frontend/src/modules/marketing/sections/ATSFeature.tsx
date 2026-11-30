import { motion } from "framer-motion";
import { Check } from "lucide-react";

import { Section } from "@bridgelyn/maya-kit";
import { fadeUp } from "@bridgelyn/maya-kit";

const checks = [
  "ATS compatibility analysis",
  "Quality score 0–100",
  "Industry match percentage",
  "Missing skills detection",
  "Keyword optimisation",
  "Achievement enhancement",
  "Formatting recommendations",
  "Job alignment insights",
];

export function ATSFeature() {
  return (
    <Section
      id="ats"
      eyebrow="ATS résumé intelligence"
      title="Traditional ATS rejects you. Bridgelyn teaches you."
      intro="Get an actionable, AI-driven path from your current résumé to a recruiter-ready 92+ score."
      className="bg-bridgecanvas"
    >
      <div className="grid gap-8 lg:grid-cols-[1fr,1.2fr] lg:items-center">
        <motion.div variants={fadeUp}>
          <div className="relative mx-auto flex h-48 w-48 items-center justify-center sm:h-64 sm:w-64">
            <ATSDial value={92} />
          </div>
          <p className="mt-6 text-center text-sm text-stone-500">
            Target output score after Jo's recommendations.
          </p>
        </motion.div>

        <motion.ul variants={fadeUp} className="grid gap-3 sm:grid-cols-2">
          {checks.map((c) => (
            <li
              key={c}
              className="flex items-center gap-3 rounded-xl border border-bridgecanvas-300 bg-white p-3"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-bridgeaction-50 text-bridgeaction">
                <Check className="h-4 w-4" />
              </span>
              <span className="text-sm text-stone-700">{c}</span>
            </li>
          ))}
        </motion.ul>
      </div>
    </Section>
  );
}

function ATSDial({ value }: { value: number }) {
  const radius = 100;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  return (
    <svg viewBox="0 0 240 240" className="h-full w-full">
      <circle
        cx="120"
        cy="120"
        r={radius}
        stroke="rgba(10,31,23,0.08)"
        strokeWidth="14"
        fill="none"
      />
      <motion.circle
        cx="120"
        cy="120"
        r={radius}
        stroke="#0B7A4B"
        strokeWidth="14"
        fill="none"
        strokeLinecap="round"
        strokeDasharray={circumference}
        initial={{ strokeDashoffset: circumference }}
        whileInView={{ strokeDashoffset: offset }}
        viewport={{ once: true }}
        transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        transform="rotate(-90 120 120)"
      />
      <text
        x="120"
        y="118"
        textAnchor="middle"
        className="fill-bridgeink text-[58px] font-semibold"
        style={{ fontFamily: "Inter, system-ui, sans-serif" }}
      >
        {value}
      </text>
      <text
        x="120"
        y="148"
        textAnchor="middle"
        className="fill-stone-500 text-[12px] uppercase tracking-[0.18em]"
        style={{ fontFamily: "Inter, system-ui, sans-serif" }}
      >
        ATS score
      </text>
    </svg>
  );
}
