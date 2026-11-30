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

import { fadeUp } from "@bridgelyn/maya-kit";

export function PillarsBento() {
  return (
    <section
      id="product"
      className="relative px-5 py-24 text-white sm:px-6 sm:py-32"
      style={{ backgroundColor: "#142B4F" }}
    >
      <div className="mx-auto max-w-6xl">
        <motion.header
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="mb-12 max-w-3xl"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bridgeblue-300">
            What we built
          </p>
          <h2 className="mt-3 text-4xl font-semibold leading-[1.05] tracking-tight text-white sm:text-5xl">
            One ecosystem for{" "}
            <span className="text-bridgeblue-300">credibility</span>, not just
            visibility.
          </h2>
          <p className="mt-4 text-lg text-white/70">
            Five products under one platform. Each one verified, evidence-based,
            and built around what students actually need to convert ambition
            into outcomes.
          </p>
        </motion.header>

        <div className="grid auto-rows-[minmax(220px,auto)] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {/* Intelligence — Jo spotlight (deep dive lives on /product#jo) */}
          <JoSpotlightCard />

          {/* ATS */}
          <BentoCard
            className="bg-white text-bridgeink lg:col-span-2"
            eyebrow="Assessment"
            title="ATS Score · 92"
            body="From rejection black-hole to recruiter-ready in one analysis."
            visual={<ATSVisual />}
            href="/product#ats"
            accent="text-bridgeblue"
            icon={ShieldCheck}
          />

          {/* Mentorship */}
          <BentoCard
            className="bg-white text-bridgeink lg:col-span-2"
            eyebrow="Mentorship"
            title="Verified mentors only"
            body="Identity, credentials, and domain expertise — checked before any session."
            icon={Handshake}
            accent="text-bridgeblue"
            visual={<MentorVisual />}
            href="/product#mentorship"
          />

          {/* Community */}
          <BentoCard
            className="bg-bridgeblue text-white lg:col-span-2"
            accent="text-white/85"
            eyebrow="Community"
            title="Projects Hub"
            body="Launch initiatives. Build teams. Ship work that proves itself."
            icon={Users}
          />

          {/* Opportunity */}
          <BentoCard
            className="border border-white/10 bg-bridgenavy-950 text-white lg:col-span-2"
            accent="text-bridgeblue-300"
            eyebrow="Opportunity"
            title="Discovered, not buried"
            body="Recruiters search by evidence — XP, projects, endorsements, scores."
            icon={Compass}
          />
        </div>
      </div>
    </section>
  );
}

// Jo spotlight — fills the dominant 4x2 tile with an "agent worklog" that
// shows Jo *doing* things (agentic), not just answering.
const joWorklog = [
  { label: "Built 90-day roadmap → Backend Engineer" },
  { label: "Audited résumé · ATS score 92" },
  { label: "Found 3 skill gaps · generated practice set" },
  { label: "Running mock interview · 12 questions", active: true },
];

function JoSpotlightCard() {
  return (
    <motion.article
      variants={fadeUp}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-50px" }}
      className="group relative overflow-hidden rounded-2xl border border-white/10 bg-bridgenavy-950 p-6 text-white transition hover:-translate-y-0.5 hover:shadow-lg sm:p-7 lg:col-span-4 lg:row-span-2"
    >
      <div
        className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-bridgeblue/20 blur-3xl"
        aria-hidden
      />
      <div className="relative z-10 grid h-full gap-6 lg:grid-cols-2 lg:gap-8">
        <div className="flex flex-col">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bridgeteal">
              Intelligence
            </p>
            <Brain className="h-5 w-5 text-bridgeteal" aria-hidden />
          </div>
          <h3 className="mt-4 text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
            Jo · agentic AI
          </h3>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/70">
            Career roadmaps, résumé audits, skill gaps, mock interviews — all
            done, not just answered.
          </p>
          <Link
            to="/product#jo"
            className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-semibold text-bridgeteal transition hover:text-white"
          >
            Tour Jo
            <span aria-hidden>→</span>
          </Link>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur">
          <div className="flex items-center gap-2 border-b border-white/10 pb-3">
            <span className="flex gap-1.5" aria-hidden>
              <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
              <span className="h-2.5 w-2.5 rounded-full bg-bridgeteal" />
            </span>
            <p className="text-xs font-medium text-white/60">Jo · worklog</p>
          </div>
          <ul className="mt-4 space-y-3.5">
            {joWorklog.map((task) => (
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
          active ? "bg-bridgeteal/20" : "bg-bridgeteal text-bridgeink"
        }`}
        aria-hidden
      >
        {active ? (
          <span className="h-2 w-2 animate-pulse rounded-full bg-bridgeteal" />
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
  accent = "text-bridgeblue",
  icon: Icon = Sparkles,
}: BentoCardProps) {
  return (
    <motion.article
      variants={fadeUp}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-50px" }}
      className={`group relative overflow-hidden rounded-2xl border border-slate-200/70 p-6 transition hover:-translate-y-0.5 hover:shadow-lg sm:p-7 ${className}`}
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
            Learn more
            <span aria-hidden>→</span>
          </Link>
        ) : null}
      </div>
    </motion.article>
  );
}

// Sub-visuals -------------------------------------------------------------
function ATSVisual() {
  return (
    <div className="mt-4 grid grid-cols-3 gap-2">
      <ScoreCell label="ATS" value={92} accent="bg-bridgeteal text-bridgeink" />
      <ScoreCell label="Quality" value={78} accent="bg-bridgenavy text-white" />
      <ScoreCell label="Match" value={64} accent="bg-bridgeblue text-white" />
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
  return (
    <div className="relative mt-4 flex -space-x-3">
      {["#4169E1", "#142B4F", "#0B7A70", "#3457C9"].map((color, i) => (
        <div
          key={color}
          className="grid h-10 w-10 place-items-center rounded-full border-2 border-white text-xs font-semibold text-white shadow-sm"
          style={{ backgroundColor: color, zIndex: 4 - i }}
        >
          {["A", "P", "R", "M"][i]}
        </div>
      ))}
      <div className="ml-4 grid h-10 w-10 place-items-center rounded-full border-2 border-white bg-slate-100 text-xs font-medium text-slate-600">
        +47
      </div>
    </div>
  );
}
