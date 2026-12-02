import { motion } from "framer-motion";
import { ArrowUpRight, Briefcase, GraduationCap, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { AvatarStack, Trans, useTranslation, type TFunction } from "@bridgelyn/maya-kit";
import { Link } from "react-router-dom";

import { Backdrop } from "./Backdrop";

interface PersonaCard {
  icon: LucideIcon;
  /** Illustrated faces (seeds) for this audience. */
  faces: string[];
  eyebrow: string;
  title: string;
  body: string;
  ctaLabel: string;
  to: string;
  bg: string;
  text: string;
  rotate: string;
}

const personas = (t: TFunction): PersonaCard[] => [
  {
    icon: GraduationCap,
    faces: ["bl-20", "bl-4", "bl-8"],
    eyebrow: t("Students"),
    title: t("Build a profile worth hiring from."),
    body: t("Free forever. Jo, ATS, mentor access, and verified XP from day one."),
    ctaLabel: t("Create student account"),
    to: "/register/student",
    bg: "bg-bridgeaction",
    text: "text-white",
    rotate: "-rotate-1",
  },
  {
    icon: Users,
    faces: ["bl-11", "bl-31"],
    eyebrow: t("Mentors"),
    title: t("Pay it forward. Get paid for it."),
    body: t("Verified before activation. Manage availability, endorse skills, build reputation."),
    ctaLabel: t("Apply to mentor"),
    to: "/apply/mentor",
    bg: "bg-white",
    text: "text-bridgeink",
    rotate: "rotate-0",
  },
  {
    icon: Briefcase,
    faces: ["bl-2", "bl-26"],
    eyebrow: t("Recruiters"),
    title: t("Hire from proof, not résumés."),
    body: t("Search verified candidates by skill, XP, projects, mentor endorsements."),
    ctaLabel: t("Hire on Bridgelyn"),
    to: "/register/recruiter",
    bg: "bg-bridgedeep",
    text: "text-white",
    rotate: "rotate-1",
  },
];

export function PersonaCards() {
  const { t } = useTranslation("marketing");
  return (
    <section id="recruiters" className="relative isolate overflow-hidden bg-bridgecanvas px-5 py-24 sm:px-6 sm:py-28">
      <Backdrop tone="light" arcs="top-right" echo="bottom-left" sparks />
      <div className="mx-auto max-w-6xl">
        <motion.header
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="mb-14 max-w-3xl"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bridgeaction">
            {t("Three doors. One ecosystem.")}
          </p>
          <h2 className="mt-3 text-4xl font-semibold leading-[1.05] tracking-tight text-bridgeink sm:text-6xl">
            <Trans
              t={t}
              i18nKey="Pick the path that <hl>fits you.</hl>"
              components={{ hl: <span className="text-bridgeaction" /> }}
            />
          </h2>
        </motion.header>

        <div className="grid gap-6 lg:grid-cols-3">
          {personas(t).map((p, i) => (
            <motion.div
              key={p.to}
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className={`group lg:${p.rotate} transition-transform hover:rotate-0`}
            >
              <Link
                to={p.to}
                className={`relative flex h-full flex-col gap-6 overflow-hidden rounded-2xl p-7 transition-transform hover:-translate-y-1 ${p.bg} ${p.text}`}
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] opacity-70">
                    {p.eyebrow}
                  </p>
                  <p.icon className="h-6 w-6 opacity-90" aria-hidden />
                </div>
                <AvatarStack seeds={p.faces} size={52} />

                <div>
                  <h3 className="text-3xl font-semibold leading-[1.05] tracking-tight">
                    {p.title}
                  </h3>
                  <p className="mt-3 text-base leading-relaxed opacity-80">{p.body}</p>
                </div>

                <div className="mt-auto inline-flex items-center gap-2 text-sm font-semibold">
                  {p.ctaLabel}
                  <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
