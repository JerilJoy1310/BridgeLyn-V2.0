import { motion } from "framer-motion";
import {
  Award,
  BadgeCheck,
  GitBranch,
  HeartHandshake,
  Sparkles,
  Star,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Section } from "@bridgelyn/maya-kit";
import { fadeUp } from "@bridgelyn/maya-kit";

interface VerificationItem {
  icon: LucideIcon;
  name: string;
  body: string;
}

const items: VerificationItem[] = [
  {
    icon: BadgeCheck,
    name: "Profile validation",
    body: "Identity + credential verification via institutional email or LinkedIn.",
  },
  {
    icon: GitBranch,
    name: "Project validation",
    body: "Projects link to GitHub or live URLs as proof of work.",
  },
  {
    icon: HeartHandshake,
    name: "Mentor endorsements",
    body: "Verified mentors endorse specific skills after direct observation.",
  },
  {
    icon: Award,
    name: "Achievement tracking",
    body: "Certifications, hackathons, publications — with verifiable evidence.",
  },
  {
    icon: Sparkles,
    name: "Skill verification",
    body: "Platform assessment scores feed directly into the verified profile.",
  },
  {
    icon: Star,
    name: "Activity-based reputation",
    body: "XP, endorsements, and contributions aggregate into a tamper-proof score.",
  },
];

export function VerifiedIdentity() {
  return (
    <Section
      id="verified"
      eyebrow="Verified professional identity"
      title="Traditional résumés rely on claims. Bridgelyn relies on proof."
      intro="Every signal on a Bridgelyn profile is backed by verified activity — so recruiters can hire from evidence, not narrative."
      className="bg-white"
    >
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {items.map(({ icon: Icon, name, body }) => (
          <motion.div
            key={name}
            variants={fadeUp}
            className="flex h-full items-start gap-4 rounded-2xl border border-bridgecanvas-300 bg-white p-5"
          >
            <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-bridgedeep text-white">
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-bridgeink">{name}</h3>
              <p className="mt-1 text-sm leading-relaxed text-stone-600">{body}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </Section>
  );
}
