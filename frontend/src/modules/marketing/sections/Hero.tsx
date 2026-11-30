import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

import { Marquee, fadeUp, stagger } from "@bridgelyn/maya-kit";
import { useMouseGlow } from "@bridgelyn/maya-kit";

const trustItems = [
  "580M Indians aged 5–24",
  "53,461 colleges",
  "1,409 universities",
  "70% skill-employable",
  "Only 17% hired",
  "India Skills Report 2026",
  "Verified by mentors, not pedigrees",
  "Built for the next 50M engineers",
];

export function Hero() {
  const glowRef = useMouseGlow<HTMLElement>();

  return (
    <section
      ref={glowRef}
      className="relative flex min-h-[100svh] flex-col overflow-hidden text-white"
      style={
        {
          backgroundColor: "#142B4F",
          "--glow-x": "50%",
          "--glow-y": "30%",
        } as React.CSSProperties
      }
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            "radial-gradient(circle 600px at var(--glow-x) var(--glow-y), rgba(65,105,225,0.35), transparent 60%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-32 top-24 h-[480px] w-[480px] rounded-full bg-bridgeblue/20 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_top,#000_30%,transparent_70%)]"
      />

      <div className="relative flex w-full flex-1 items-center">
        <div className="mx-auto grid w-full max-w-6xl gap-12 px-5 py-20 sm:px-6 sm:py-24 lg:grid-cols-[1.1fr,1fr] lg:items-center">
        <motion.div
          initial="hidden"
          animate="show"
          variants={stagger}
          className="flex flex-col gap-6"
        >
          <motion.span
            variants={fadeUp}
            className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-white/80 backdrop-blur"
          >
            <Sparkles className="h-3.5 w-3.5 text-bridgeteal" aria-hidden />
            AI-powered student operating system
          </motion.span>

          <motion.h1
            variants={fadeUp}
            className="text-[3rem] font-semibold leading-[0.96] tracking-tightest text-white sm:text-7xl lg:text-[5.5rem]"
          >
            Talent is a{" "}
            <span className="relative text-bridgeblue-300">
              proof
              <svg
                className="absolute -bottom-2 left-0 h-2 w-full"
                viewBox="0 0 100 8"
                preserveAspectRatio="none"
                aria-hidden
              >
                <motion.path
                  d="M0 6 Q 25 0 50 4 T 100 5"
                  fill="none"
                  stroke="#8EA6F5"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.5, delay: 0.45, ease: "easeInOut" }}
                />
              </svg>
            </span>{" "}
            <br className="hidden sm:inline" />
            problem, not a{" "}
            <span className="relative text-white/70">
              pedigree
              <svg
                className="absolute inset-x-0 top-1/2 h-2 w-full -translate-y-1/2 overflow-visible"
                viewBox="0 0 100 8"
                preserveAspectRatio="none"
                aria-hidden
              >
                <motion.path
                  d="M1 4 Q 50 1 99 5"
                  fill="none"
                  stroke="#F97066"
                  strokeWidth="3"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.45, delay: 0.85, ease: "easeInOut" }}
                />
              </svg>
            </span>{" "}
            one.
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="max-w-xl text-lg leading-relaxed text-white/70 sm:text-xl"
          >
            Bridgelyn is the credibility layer for India's next 50 million
            engineers. Verified profiles. Agentic guidance. Real mentors.
            Evidence-based hiring.
          </motion.p>

          <motion.div
            variants={fadeUp}
            className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap"
          >
            <Link
              to="/register/student"
              className="group inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-base font-semibold text-bridgeink transition hover:bg-white/90 sm:justify-start"
            >
              Get started — it's free
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>
            <Link
              to="/register/recruiter"
              className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-white/20 bg-white/5 px-6 py-3 text-base font-semibold text-white backdrop-blur transition hover:bg-white/10"
            >
              Hire on Bridgelyn
            </Link>
          </motion.div>
        </motion.div>

          <HeroVisual />
        </div>
      </div>

      <div className="relative border-t border-white/10 py-5">
        <Marquee items={trustItems} />
      </div>
    </section>
  );
}

function HeroVisual() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="relative mx-auto w-full max-w-md lg:max-w-none"
    >
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-gradient-to-br from-bridgeblue/30 via-bridgeteal/15 to-transparent blur-3xl"
      />

      <div
        className="relative rounded-2xl border border-white/10 p-4 shadow-2xl backdrop-blur"
        style={{ backgroundColor: "rgba(10, 26, 51, 0.8)" }}
      >
        <div className="rounded-2xl bg-white p-5 text-bridgeink shadow-inner">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-medium">Jo · 12:42</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-bridgeteal-50 px-2 py-0.5 text-bridgeteal-700">
              <span className="h-1.5 w-1.5 rounded-full bg-bridgeteal-500" aria-hidden />
              live
            </span>
          </div>

          <div className="mt-4 flex items-center gap-4">
            <ATSDial value={92} />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-bridgeblue">
                ATS score
              </p>
              <p className="text-xl font-semibold">92 / 100</p>
              <p className="text-xs text-slate-500">+18 since last week</p>
            </div>
          </div>

          <div className="mt-4 space-y-2">
            <ProgressRow label="Industry match" value={78} accent="bg-bridgeteal" />
            <ProgressRow label="Quality" value={64} accent="bg-bridgeblue" />
            <ProgressRow label="Sections" value={88} accent="bg-bridgenavy" />
          </div>

          <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                XP earned today
              </p>
              <p className="text-sm font-semibold">+250 XP · Mentor session</p>
            </div>
            <span className="rounded-md bg-bridgenavy px-2 py-1 text-xs font-semibold text-white">
              Lvl 4
            </span>
          </div>
        </div>
      </div>

      <motion.div
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -left-6 top-12 hidden rounded-2xl border border-white/15 px-4 py-3 text-sm font-medium text-white shadow-xl backdrop-blur sm:block"
        style={{ backgroundColor: "rgba(10, 26, 51, 0.9)" }}
      >
        <p className="text-[10px] uppercase tracking-wider text-white/60">
          Mentor endorsed
        </p>
        <p className="mt-0.5">System design · ⭐ 4.9</p>
      </motion.div>

      <motion.div
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
        className="absolute -right-4 bottom-8 hidden rounded-2xl border border-white/15 px-4 py-3 text-sm font-medium text-white shadow-xl backdrop-blur sm:block"
        style={{ backgroundColor: "rgba(10, 26, 51, 0.9)" }}
      >
        <p className="text-[10px] uppercase tracking-wider text-bridgeteal">Jo</p>
        <p className="mt-0.5">Roadmap ready — 12 weeks</p>
      </motion.div>
    </motion.div>
  );
}

function ATSDial({ value }: { value: number }) {
  const r = 28;
  const c = 2 * Math.PI * r;
  const offset = c - (value / 100) * c;
  return (
    <svg viewBox="0 0 80 80" className="h-16 w-16">
      <circle cx="40" cy="40" r={r} stroke="#E8EEFF" strokeWidth="6" fill="none" />
      <motion.circle
        cx="40"
        cy="40"
        r={r}
        stroke="#20C6B7"
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
        strokeDasharray={c}
        initial={{ strokeDashoffset: c }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
        transform="rotate(-90 40 40)"
      />
      <text
        x="40"
        y="46"
        textAnchor="middle"
        className="fill-bridgeink text-[20px] font-bold"
        style={{ fontFamily: "Inter" }}
      >
        {value}
      </text>
    </svg>
  );
}

function ProgressRow({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent: string;
}) {
  return (
    <div>
      <div className="flex justify-between text-[11px] font-medium text-slate-500">
        <span>{label}</span>
        <span>{value}%</span>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          className={`h-full rounded-full ${accent}`}
        />
      </div>
    </div>
  );
}
