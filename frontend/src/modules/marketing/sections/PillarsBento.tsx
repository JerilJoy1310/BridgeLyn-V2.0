import { motion } from "framer-motion";
import {
  Brain,
  Check,
  Compass,
  Handshake,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
// Sparkles kept as a default-icon fallback in BentoCard below.

import { AvatarStack, Trans, fadeUp, useTranslation, type TFunction } from "@bridgelyn/maya-kit";

import { Backdrop } from "./Backdrop";

export function PillarsBento() {
  const { t } = useTranslation("marketing");
  return (
    <section id="product" className="relative isolate overflow-hidden bg-bridgedeep px-5 py-24 text-white sm:px-6 sm:py-32">
      <Backdrop tone="dark" arcs="top-right" echo="bottom-left" />
      <div className="mx-auto max-w-6xl">
        <motion.header
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="mb-12 max-w-3xl"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bridgeaction-300">
            {t("What we built")}
          </p>
          <h2 className="mt-3 text-4xl font-semibold leading-[1.05] tracking-tight text-white sm:text-5xl">
            <Trans
              t={t}
              i18nKey="One ecosystem for <hl>credibility</hl>, not just visibility."
              components={{ hl: <span className="text-bridgeaction-300" /> }}
            />
          </h2>
          <p className="mt-4 text-lg text-white/70">
            {t("Five products under one platform. Each one verified, evidence-based, and built around what students actually need to convert ambition into outcomes.")}
          </p>
        </motion.header>

        <div className="grid auto-rows-[minmax(220px,auto)] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {/* Intelligence — Jo spotlight (deep dive lives on /product#jo) */}
          <JoSpotlightCard />

          {/* ATS */}
          <BentoCard
            className="bg-white text-bridgeink lg:col-span-2"
            eyebrow={t("Assessment")}
            title={t("ATS Score · 92")}
            body={t("From rejection black-hole to recruiter-ready in one analysis.")}
            visual={<ATSVisual />}
            href="/product#ats"
            accent="text-bridgeaction"
            icon={ShieldCheck}
          />

          {/* Mentorship */}
          <BentoCard
            className="bg-white text-bridgeink lg:col-span-2"
            eyebrow={t("Mentorship")}
            title={t("Verified mentors only")}
            body={t("Identity, credentials, and domain expertise — checked before any session.")}
            icon={Handshake}
            accent="text-bridgeaction"
            visual={<MentorVisual />}
            href="/product#mentorship"
          />

          {/* Community */}
          <BentoCard
            className="bg-bridgeaction text-white lg:col-span-2"
            accent="text-white/85"
            eyebrow={t("Community")}
            title={t("Projects Hub")}
            body={t("Launch initiatives. Build teams. Ship work that proves itself.")}
            icon={Users}
          />

          {/* Opportunity */}
          <BentoCard
            className="border border-white/10 bg-bridgedeep text-white lg:col-span-2"
            accent="text-bridgeaction-300"
            eyebrow={t("Opportunity")}
            title={t("Discovered, not buried")}
            body={t("Recruiters search by evidence — XP, projects, endorsements, scores.")}
            icon={Compass}
          />
        </div>
      </div>
    </section>
  );
}

// Jo spotlight — fills the dominant 4x2 tile with an "agent worklog" that
// shows Jo *doing* things (agentic), not just answering.
const joWorklog = (t: TFunction) => [
  { label: t("Built 90-day roadmap → Backend Engineer") },
  { label: t("Audited résumé · ATS score 92") },
  { label: t("Found 3 skill gaps · generated practice set") },
  { label: t("Running mock interview · 12 questions"), active: true },
];

function JoSpotlightCard() {
  const { t } = useTranslation("marketing");
  return (
    <motion.article
      variants={fadeUp}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-50px" }}
      className="group relative overflow-hidden rounded-2xl border border-white/10 bg-bridgedeep p-6 text-white transition hover:-translate-y-0.5 hover:shadow-lg sm:p-7 lg:col-span-4 lg:row-span-2"
    >
      <div className="relative z-10 grid h-full gap-6 lg:grid-cols-2 lg:gap-8">
        <div className="flex flex-col">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bridgejo-300">
              {t("Intelligence")}
            </p>
            <Brain className="h-5 w-5 text-bridgejo-300" aria-hidden />
          </div>
          <h3 className="mt-4 text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
            {t("Jo · agentic AI")}
          </h3>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/70">
            {t("Career roadmaps, résumé audits, skill gaps, mock interviews — all done, not just answered.")}
          </p>
          <Link
            to="/product#jo"
            className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-semibold text-bridgejo-300 transition hover:text-white"
          >
            {t("Tour Jo")}
            <span aria-hidden>→</span>
          </Link>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur">
          <div className="flex items-center gap-2 border-b border-white/10 pb-3">
            <span className="flex gap-1.5" aria-hidden>
              <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
              <span className="h-2.5 w-2.5 rounded-full bg-bridgeproof" />
            </span>
            <p className="text-xs font-medium text-white/60">{t("Jo · worklog")}</p>
          </div>
          <ul className="mt-4 space-y-3.5">
            {joWorklog(t).map((task) => (
              <WorklogRow key={task.label} label={task.label} active={task.active} />
            ))}
          </ul>
        </div>
      </div>
    </motion.article>
  );
}

function WorklogRow({ label, active = false }: { label: string; active?: boolean }) {
  return (
    <li className="flex items-start gap-3">
      <span
        className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
          active ? "bg-bridgeproof/20" : "bg-bridgeproof text-bridgeink"
        }`}
        aria-hidden
      >
        {active ? (
          <span className="h-2 w-2 animate-pulse rounded-full bg-bridgeproof" />
        ) : (
          <Check className="h-3 w-3" strokeWidth={3} />
        )}
      </span>
      <span className={`text-sm leading-snug ${active ? "text-white/55" : "text-white/85"}`}>
        {label}
      </span>
    </li>
  );
}

interface BentoCardProps {
  className?: string;
  eyebrow: string;
  title: string;
  body: string;
  visual?: React.ReactNode;
  href?: string;
  accent?: string;
  icon?: React.ElementType;
}

function BentoCard({
  className = "",
  eyebrow,
  title,
  body,
  visual,
  href,
  accent = "text-bridgeaction",
  icon: Icon = Sparkles,
}: BentoCardProps) {
  const { t } = useTranslation("marketing");
  return (
    <motion.article
      variants={fadeUp}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-50px" }}
      className={`group relative overflow-hidden rounded-2xl border border-bridgecanvas-300/70 p-6 transition hover:-translate-y-0.5 hover:shadow-lg sm:p-7 ${className}`}
    >
      <div className="relative z-10 flex h-full flex-col gap-4">
        <div className="flex items-center justify-between">
          <p className={`text-xs font-semibold uppercase tracking-[0.18em] ${accent}`}>
            {eyebrow}
          </p>
          <Icon className={`h-5 w-5 ${accent}`} aria-hidden />
        </div>
        <div>
          <h3 className="text-xl font-semibold leading-tight tracking-tight sm:text-2xl">
            {title}
          </h3>
          <p className="mt-2 text-sm leading-relaxed opacity-80">{body}</p>
        </div>
        {visual ? <div className="mt-auto">{visual}</div> : null}
        {href ? (
          <Link
            to={href}
            className={`mt-auto inline-flex items-center gap-2 text-sm font-semibold ${accent} transition hover:opacity-80`}
          >
            {t("Learn more")}
            <span aria-hidden>→</span>
          </Link>
        ) : null}
      </div>
    </motion.article>
  );
}

// Sub-visuals -------------------------------------------------------------
function ATSVisual() {
  const { t } = useTranslation("marketing");
  return (
    <div className="mt-4 grid grid-cols-3 gap-2">
      <ScoreCell label="ATS" value={92} accent="bg-bridgeproof text-bridgeink" />
      <ScoreCell label={t("Quality")} value={78} accent="bg-bridgedeep text-white" />
      <ScoreCell label={t("Match")} value={64} accent="bg-bridgeaction text-white" />
    </div>
  );
}

function ScoreCell({ label, value, accent }: { label: string; value: number; accent: string }) {
  return (
    <div className={`rounded-xl px-2 py-3 text-center ${accent}`}>
      <p className="text-[10px] uppercase tracking-wider opacity-80">{label}</p>
      <p className="text-xl font-bold">{value}</p>
    </div>
  );
}

function MentorVisual() {
  const { t } = useTranslation("marketing");
  return (
    <div className="relative mt-4 flex items-center">
      <AvatarStack seeds={["bl-11", "bl-31", "bl-26", "bl-12"]} size={40} label={t("Verified mentors")} />
      <div className="ml-4 grid h-10 w-10 place-items-center rounded-full border-2 border-white bg-bridgecanvas-200 text-xs font-medium text-stone-600">
        +47
      </div>
    </div>
  );
}
