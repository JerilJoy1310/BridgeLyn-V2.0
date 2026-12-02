import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, Sparkles, Star } from "lucide-react";
import { Link } from "react-router-dom";

import {
  AvatarStack,
  Marquee,
  PersonAvatar,
  Trans,
  fadeUp,
  stagger,
  useTranslation,
  type TFunction,
} from "@bridgelyn/maya-kit";

import { Backdrop } from "./Backdrop";
import { HeroBridge } from "./HeroBridge";

const trustItems = (t: TFunction) => [
  t("580M Indians aged 5–24"),
  t("53,461 colleges"),
  t("1,409 universities"),
  t("70% skill-employable"),
  t("Only 17% hired"),
  t("India Skills Report 2026"),
  t("Verified by mentors, not pedigrees"),
  t("Built for the next 50M engineers"),
];

/**
 * Home hero (ADR-025, ADR-028): the promise on the canvas, with an example
 * Talent Passport collecting stamps, over bridge arcs and a dot grid, and the
 * cartoon bridge of students crossing from campus to career below.
 * Roles: action (CTA), proof (stamps, XP), Jo.
 */
export function Hero() {
  const { t } = useTranslation("marketing");
  return (
    <section className="relative isolate overflow-hidden bg-bridgecanvas text-bridgeink">
      <Backdrop tone="light" arcs="top-right" echo="bottom-left" sparks />
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-14 px-5 pb-8 pt-28 sm:px-6 sm:pt-36 lg:grid-cols-2 lg:items-center lg:gap-10 lg:pb-6">
        <motion.div initial="hidden" animate="show" variants={stagger} className="flex flex-col gap-6">
          <motion.span
            variants={fadeUp}
            className="inline-flex w-fit items-center gap-2 rounded-full bg-bridgejo-50 px-3 py-1.5 text-[13px] font-semibold text-bridgejo-700"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden />
            {t("AI-powered student operating system")}
          </motion.span>

          <motion.h1
            variants={fadeUp}
            className="hero-title text-[2.6rem] font-extrabold leading-[1.02] tracking-[-0.035em] sm:text-6xl lg:text-[4.25rem]"
          >
            <Trans
              t={t}
              i18nKey="Talent is a <mark>proof</mark> problem, not a pedigree one."
              components={{ mark: <span className="mark-proof" /> }}
            />
          </motion.h1>

          <motion.p variants={fadeUp} className="max-w-xl text-lg leading-relaxed text-bridgemuted sm:text-xl">
            {t(
              "Bridgelyn is the credibility layer for India's next 50 million engineers. Verified profiles. Agentic guidance. Real mentors. Evidence-based hiring.",
            )}
          </motion.p>

          <motion.div variants={fadeUp} className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap">
            <Link
              to="/register/student"
              className="group inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-full bg-bridgeaction px-7 text-base font-semibold text-white transition hover:bg-bridgeaction-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bridgejo"
            >
              {t("Get started — it's free")}
              <ArrowRight className="h-4 w-4 text-bridgeproof transition group-hover:translate-x-0.5" aria-hidden />
            </Link>
            <Link
              to="/register/recruiter"
              className="inline-flex min-h-[52px] items-center justify-center rounded-full border-[1.5px] border-bridgeink px-7 text-base font-semibold text-bridgeink transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bridgejo"
            >
              {t("Hire on Bridgelyn")}
            </Link>
          </motion.div>

          <motion.div variants={fadeUp} className="hero-proof-row flex items-center gap-3">
            <AvatarStack seeds={["bl-4", "bl-8", "bl-30", "bl-27", "bl-36"]} size={40} />
            <p className="min-w-0 text-sm font-semibold leading-snug text-bridgeink/80">
              <Trans
                t={t}
                i18nKey="Students, mentors and recruiters<br/> meet on proof, not pedigree."
                components={{ br: <br className="hidden sm:block" /> }}
              />
            </p>
          </motion.div>

          <motion.ul variants={fadeUp} className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-bridgeink/80">
            <li className="inline-flex items-center gap-1.5">
              <Check className="h-4 w-4 text-bridgeaction" strokeWidth={2.6} aria-hidden />
              {t("Free forever for students")}
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Check className="h-4 w-4 text-bridgeaction" strokeWidth={2.6} aria-hidden />
              {t("Verified by mentors, not pedigrees")}
            </li>
          </motion.ul>
        </motion.div>

        <PassportVisual />
      </div>

      <div className="mx-auto w-full max-w-6xl px-5 sm:px-6">
        <HeroBridge />
      </div>

      <div className="border-y border-bridgecanvas-300 bg-white/60 py-4 text-bridgemuted">
        <Marquee items={trustItems(t)} />
      </div>
    </section>
  );
}

const fieldLabel = "text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#8FA39A]";

/** An example passport — decorative, so it's hidden from assistive tech and described once. */
function PassportVisual() {
  const { t } = useTranslation("marketing");
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={{ opacity: 0, y: reduce ? 0 : 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="relative mx-auto w-full max-w-[560px] lg:h-[500px]"
    >
      <p className="sr-only">
        {t("Illustration: an example Talent Passport with stamps for a verified skill, a mentor endorsement and an ATS score.")}
      </p>
      <div aria-hidden className="flex flex-col gap-5 lg:block">
        <div className="relative overflow-hidden rounded-[18px] bg-bridgedeep p-6 text-white shadow-[0_30px_60px_-30px_rgba(10,31,23,0.55)] lg:absolute lg:left-6 lg:top-16 lg:w-[470px] lg:-rotate-[2.5deg]">
          <svg
            width="260"
            height="130"
            viewBox="0 0 260 130"
            fill="none"
            className="pointer-events-none absolute -right-8 -top-3"
          >
            <g stroke="#5EE39B" strokeOpacity="0.2" strokeWidth="1.5">
              <path d="M10 130a120 120 0 0 1 240 0" />
              <path d="M40 130a90 90 0 0 1 180 0" />
              <path d="M70 130a60 60 0 0 1 120 0" />
              <path d="M100 130a30 30 0 0 1 60 0" />
            </g>
          </svg>
          <div className="relative flex items-center">
            <span className="text-xs font-bold tracking-[0.14em] text-bridgemuted-300">TALENT PASSPORT</span>
          </div>
          <div className="relative mt-5 flex gap-4">
            <PersonAvatar seed="bl-20" size={96} tone="proof" shape="rounded" />
            <dl className="grid flex-1 grid-cols-2 gap-x-4 gap-y-2.5">
              <div>
                <dt className={fieldLabel}>Name</dt>
                <dd className="mt-0.5 text-[15px] font-semibold">Aditi S.</dd>
              </div>
              <div>
                <dt className={fieldLabel}>ID</dt>
                <dd className="mt-0.5 font-mono text-sm">BL-26-04817</dd>
              </div>
              <div>
                <dt className={fieldLabel}>Track</dt>
                <dd className="mt-0.5 text-[15px] font-semibold">Backend Engineer</dd>
              </div>
              <div>
                <dt className={fieldLabel}>Level</dt>
                <dd className="mt-0.5 text-[15px] font-semibold">
                  7<span className="block text-[13px] font-bold tabular-nums text-bridgeproof">2,450 XP total</span>
                </dd>
              </div>
              <div className="col-span-2">
                <dt className={fieldLabel}>Verified</dt>
                <dd className="mt-0.5 text-sm text-[#E3EEE8]">4 skills · 1 mentor endorsement · ATS 92</dd>
              </div>
            </dl>
          </div>
          <div className="relative mt-5 overflow-hidden whitespace-nowrap border-t border-dashed border-bridgedeep-600 pt-3 font-mono text-xs leading-relaxed tracking-[0.08em] text-[#8FA39A]">
            <div>P&lt;INDBRIDGELYN&lt;&lt;ADITI&lt;S&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;</div>
            <div>BL2604817&lt;&lt;VERIFIED&lt;&lt;SYSDESIGN&lt;&lt;ATS92&lt;&lt;&lt;</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 lg:contents">
          <div className="w-fit -rotate-3 rounded-xl border-2 border-bridgeink bg-bridgeproof px-3.5 py-2.5 text-bridgeink shadow-[3px_3px_0_#0A1F17] lg:absolute lg:right-2 lg:top-4 lg:rotate-[9deg]">
            <div className="text-lg font-extrabold tracking-[0.06em]">VERIFIED</div>
            <div className="mt-0.5 text-[11px] font-bold tracking-[0.06em]">SYSTEM DESIGN · NOV 2026</div>
          </div>
          <div className="flex h-[118px] w-[118px] rotate-6 flex-col items-center justify-center rounded-full border-[2.5px] border-bridgejo bg-bridgecanvas/95 text-center text-bridgejo-700 shadow-[inset_0_0_0_5px_rgba(246,249,247,0.95),inset_0_0_0_6.5px_#6A45F5] lg:absolute lg:bottom-14 lg:right-6 lg:-rotate-[11deg]">
            <PersonAvatar seed="bl-11" size={34} tone="jo" />
            <span className="mt-1 text-[12px] font-extrabold tracking-[0.06em]">ENDORSED</span>
            <span className="inline-flex items-center gap-1 text-xs font-bold">
              <Star className="h-3 w-3 fill-bridgejo text-bridgejo" /> 4.9
            </span>
          </div>
        </div>

        <div className="flex w-full max-w-[340px] items-start gap-3 rounded-2xl border border-bridgecanvas-300 bg-white p-4 shadow-[0_20px_40px_-24px_rgba(10,31,23,0.35)] lg:absolute lg:bottom-1 lg:left-0">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-bridgejo">
            <Sparkles className="h-4 w-4 text-white" />
          </span>
          <span className="min-w-0">
            <span className="block text-[13px] font-bold text-bridgejo-700">Jo</span>
            <span className="mt-0.5 block text-sm leading-snug text-bridgeink">
              {t("Route planned: 12 weeks to Backend Engineer. Today's practice takes 8 minutes.")}
            </span>
          </span>
        </div>
      </div>
    </motion.div>
  );
}
