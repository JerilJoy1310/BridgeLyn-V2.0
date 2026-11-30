import { motion } from "framer-motion";
import { MapPin, Phone, Video } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Section } from "@bridgelyn/maya-kit";
import { fadeUp } from "@bridgelyn/maya-kit";

interface Format {
  icon: LucideIcon;
  name: string;
  body: string;
}

const formats: Format[] = [
  {
    icon: Video,
    name: "Virtual meetings",
    body: "Global access to mentors, anywhere.",
  },
  {
    icon: Phone,
    name: "Phone sessions",
    body: "Quick career consultations on demand.",
  },
  {
    icon: MapPin,
    name: "In-person mentorship",
    body: "Location-based professional guidance.",
  },
];

const domains = [
  "Software Engineering",
  "Data Science",
  "AI & ML",
  "Cybersecurity",
  "Product Management",
  "UI / UX",
  "Business & Management",
];

export function MentorshipFeature() {
  return (
    <Section
      id="mentorship"
      eyebrow="Verified mentorship"
      title="Learn from those who've done it — and verified it."
      intro="Every mentor on Bridgelyn passes identity, credential, and domain expertise checks before going live."
      className="bg-white"
    >
      <div className="grid gap-4 sm:grid-cols-3">
        {formats.map(({ icon: Icon, name, body }) => (
          <motion.div
            key={name}
            variants={fadeUp}
            className="rounded-2xl border border-bridgecanvas-300 bg-white p-6 shadow-sm"
          >
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-bridgeaction-50 text-bridgeaction">
              <Icon className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-bridgeink">{name}</h3>
            <p className="mt-1 text-sm text-stone-600">{body}</p>
          </motion.div>
        ))}
      </div>

      <motion.div variants={fadeUp} className="mt-10">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-stone-500">
          Domains supported
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {domains.map((d) => (
            <span
              key={d}
              className="rounded-full border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700"
            >
              {d}
            </span>
          ))}
        </div>
      </motion.div>
    </Section>
  );
}
