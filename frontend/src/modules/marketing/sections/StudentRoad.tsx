import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, BadgeCheck, Flag, Rocket, Trophy, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import {
  JoMascot,
  PersonAvatar,
  Trans,
  fadeUp,
  stagger,
  useTranslation,
  type AvatarTone,
  type TFunction,
} from "@bridgelyn/maya-kit";

type Art =
  | { kind: "jo" }
  | { kind: "face"; seed: string; tone: AvatarTone }
  | { kind: "icon"; icon: LucideIcon; className: string };

interface Stop {
  title: string;
  body: string;
  sticker: string;
  stickerClass: string;
  art: Art;
}

// "You" are the same student as the passport in the hero (seed bl-20), and the
// mentor is the one who endorsed her there (bl-11).
const stops = (t: TFunction): Stop[] => [
  {
    title: t("Tell Jo your goal"),
    body: t("Pick the role you want. Jo, your AI guide, maps a week-by-week route to it."),
    sticker: t("Route planned"),
    stickerClass: "bg-bridgejo-50 text-bridgejo-700",
    art: { kind: "jo" },
  },
  {
    title: t("Know your strengths"),
    body: t("A short personality assessment shows how you work best and where you'll shine."),
    sticker: t("Strengths mapped"),
    stickerClass: "bg-bridgeaction-50 text-bridgeink",
    art: { kind: "face", seed: "bl-20", tone: "proof" },
  },
  {
    title: t("Build your proof"),
    body: t("Showcase real projects and get your resume scored by the ATS checker."),
    sticker: "ATS 92",
    stickerClass: "bg-white text-bridgeink",
    art: { kind: "icon", icon: Rocket, className: "bg-bridgeaction-50 text-bridgeaction" },
  },
  {
    title: t("Get verified"),
    body: t("Our team checks your skills, projects and ID. Every check becomes a stamp."),
    sticker: t("Verified"),
    stickerClass: "bg-bridgeproof text-bridgeink",
    art: { kind: "icon", icon: BadgeCheck, className: "bg-bridgeproof text-bridgeink" },
  },
  {
    title: t("Meet a mentor"),
    body: t("Book verified mentors for resume reviews and mock interviews. Earn endorsements."),
    sticker: t("Endorsed"),
    stickerClass: "bg-bridgejo-50 text-bridgejo-700",
    art: { kind: "face", seed: "bl-11", tone: "jo" },
  },
  {
    title: t("Get hired"),
    body: t("Recruiters search verified talent, find you and shortlist you. One profile, every job."),
    sticker: t("Hired"),
    stickerClass: "bg-bridgeproof text-bridgeink",
    art: { kind: "face", seed: "bl-30", tone: "action" },
  },
];

// Desktop road: a 1200 x 600 box. Stops sit across it at these percentages,
// alternating low and high so their cards can hang below and above the road.
const X = [10, 26, 42, 58, 74, 90];
const LOW = 340;
const HIGH = 260;
const stopY = (i: number) => (i % 2 === 0 ? LOW : HIGH);

// XP coins sit on the road halfway between some stops.
const COINS = [
  { x: (X[0] + X[1]) / 2, label: "+25 XP" },
  { x: (X[2] + X[3]) / 2, label: "+50 XP" },
  { x: (X[4] + X[5]) / 2, label: "+100 XP" },
];

// Card anchors: the first and last cards lean inwards so they stay on screen.
const ANCHOR = [
  "lg:-translate-x-[24%]",
  "lg:-translate-x-1/2",
  "lg:-translate-x-1/2",
  "lg:-translate-x-1/2",
  "lg:-translate-x-1/2",
  "lg:-translate-x-[76%]",
];

function roadPath(): string {
  const points = [{ x: 0, y: 300 }, ...X.map((x, i) => ({ x: x * 12, y: stopY(i) })), { x: 1200, y: 300 }];
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i += 1) {
    const a = points[i - 1];
    const b = points[i];
    const mid = (a.x + b.x) / 2;
    d += ` C ${mid} ${a.y}, ${mid} ${b.y}, ${b.x} ${b.y}`;
  }
  return d;
}

const ROAD = roadPath();
const hardShadow = "shadow-[3px_3px_0_theme(colors.bridgeink.DEFAULT)]";

/**
 * Home "how it works" (ADR-025): the student's road from campus to career as
 * a cartoon map. Six numbered stops on a winding road with XP coins, line-drawn
 * people and stamps. A winding road from `lg`, a vertical road on phones.
 */
// Cards hang 58 px from stops 260 px (high) and 340 px (low) down a 600 px road,
// so a card taller than this would spill past the road's box.
const CARD_ROOM = 202;

/**
 * Extra space above and below the desktop road when a card runs taller than
 * the room it has — longer languages (ADR-029). English fits, so it adds none.
 */
function useRoadSpill(list: React.RefObject<HTMLOListElement | null>): number {
  const [spill, setSpill] = useState(0);
  useEffect(() => {
    const el = list.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const wide = window.matchMedia("(min-width: 1024px)");
    const measure = () => {
      if (!wide.matches) return setSpill(0);
      const tallest = Math.max(
        0,
        ...Array.from(el.querySelectorAll<HTMLElement>("[data-road-card]")).map((card) => card.offsetHeight),
      );
      setSpill(Math.max(0, tallest - CARD_ROOM + 12));
    };
    measure();
    const observer = new ResizeObserver(measure);
    el.querySelectorAll("[data-road-card]").forEach((card) => observer.observe(card));
    wide.addEventListener("change", measure);
    return () => {
      observer.disconnect();
      wide.removeEventListener("change", measure);
    };
  }, [list]);
  return spill;
}

export function StudentRoad() {
  const { t } = useTranslation("marketing");
  const reduce = useReducedMotion();
  const list = useRef<HTMLOListElement>(null);
  const spill = useRoadSpill(list);
  return (
    <section
      id="how-it-works"
      className="relative overflow-hidden bg-white bg-[radial-gradient(theme(colors.bridgecanvas.300)_1.2px,transparent_1.6px)] px-5 py-20 [background-size:22px_22px] sm:px-6 sm:py-28"
    >
      <div className="mx-auto max-w-6xl">
        <motion.header
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="max-w-3xl"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bridgeaction">{t("How it works")}</p>
          <h2 className="mt-3 text-4xl font-extrabold leading-[1.05] tracking-[-0.03em] text-bridgeink sm:text-5xl">
            <Trans
              t={t}
              i18nKey="Your road from campus to <mark>career</mark>"
              components={{ mark: <span className="mark-proof" /> }}
            />
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-bridgemuted">
            {t("Six stops, one profile. Jo plans the route, you collect proof, mentors vouch for you and recruiters come to you.")}
          </p>
        </motion.header>

        <div
          className="relative mt-12 lg:mb-[var(--road-spill)] lg:mt-[calc(1.5rem+var(--road-spill))] lg:h-[600px]"
          style={{ "--road-spill": `${spill}px` } as React.CSSProperties}
        >
          {/* Desktop: the winding road, under a faint bridge arch. */}
          <svg
            aria-hidden
            viewBox="0 0 1200 600"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
          >
            <g fill="none" className="stroke-bridgecanvas-300" strokeWidth={2} vectorEffect="non-scaling-stroke">
              <path d="M60 600 A540 540 0 0 1 1140 600" vectorEffect="non-scaling-stroke" />
              <path d="M140 600 A460 460 0 0 1 1060 600" vectorEffect="non-scaling-stroke" />
            </g>
            <path
              d={ROAD}
              fill="none"
              className="stroke-bridgecanvas-300"
              strokeWidth={46}
              strokeLinecap="round"
              transform="translate(5 7)"
              vectorEffect="non-scaling-stroke"
            />
            <motion.path
              d={ROAD}
              fill="none"
              className="stroke-bridgedeep"
              strokeWidth={40}
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              initial={{ pathLength: reduce ? 1 : 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true, margin: "-120px" }}
              transition={{ duration: 1.6, ease: "easeInOut" }}
            />
            <motion.path
              d={ROAD}
              fill="none"
              className="stroke-bridgeproof"
              strokeWidth={3}
              strokeDasharray="16 14"
              vectorEffect="non-scaling-stroke"
              initial={{ opacity: reduce ? 1 : 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, margin: "-120px" }}
              transition={{ duration: 0.6, delay: reduce ? 0 : 1.3 }}
            />
          </svg>

          {/* Phones: the road runs down the left edge. */}
          <div aria-hidden className="absolute bottom-2 left-[19px] top-2 w-[30px] rounded-full bg-bridgedeep lg:hidden">
            <div className="mx-auto h-full w-0 border-l-[3px] border-dashed border-bridgeproof" />
          </div>

          {/* Start sign. */}
          <div
            aria-hidden
            className="relative z-10 mb-7 flex items-center gap-3 lg:absolute lg:left-0 lg:top-[210px] lg:mb-0 lg:flex-col lg:items-start lg:gap-0"
          >
            <span
              className={`flex h-[68px] w-[68px] shrink-0 items-center justify-center rounded-full border-[2.5px] border-bridgeink bg-bridgeaction-50 lg:hidden ${hardShadow}`}
            >
              <Flag className="h-7 w-7 text-bridgeaction" strokeWidth={2.4} />
            </span>
            <span
              className={`inline-flex -rotate-3 items-center gap-2 rounded-xl border-2 border-bridgeink bg-white py-1.5 pl-1.5 pr-3 ${hardShadow}`}
            >
              <PersonAvatar seed="bl-20" size={30} tone="proof" />
              <span className="text-sm font-extrabold uppercase tracking-[0.08em] text-bridgeink">{t("Start: campus")}</span>
            </span>
            <span className="ml-6 hidden h-6 w-1 rounded-full bg-bridgeink lg:block" />
          </div>

          {/* XP coins on the road (desktop). */}
          {COINS.map((c) => (
            <span
              key={c.label}
              aria-hidden
              style={{ "--x": `${c.x}%` } as React.CSSProperties}
              className={`absolute left-[var(--x)] top-[300px] z-10 hidden -translate-x-1/2 -translate-y-1/2 -rotate-6 items-center rounded-full border-2 border-bridgeink bg-bridgeproof px-2.5 py-1 text-xs font-extrabold tabular-nums text-bridgeink lg:flex ${hardShadow}`}
            >
              {c.label}
            </span>
          ))}

          <motion.ol
            ref={list}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
            variants={stagger}
            className="relative flex flex-col gap-7 lg:static lg:block"
          >
            {stops(t).map((s, i) => (
              <RoadStop key={i} stop={s} index={i} />
            ))}
          </motion.ol>

          {/* Finish flag. */}
          <div
            aria-hidden
            className="relative z-10 mt-7 flex items-center gap-3 lg:absolute lg:right-0 lg:top-[300px] lg:mt-0 lg:flex-col lg:items-end lg:gap-0"
          >
            <span className="mr-10 hidden h-12 w-1 rounded-full bg-bridgeink lg:block" />
            <span
              className={`flex h-[68px] w-[68px] shrink-0 items-center justify-center rounded-full border-[2.5px] border-bridgeink bg-bridgeproof lg:hidden ${hardShadow}`}
            >
              <Trophy className="h-7 w-7 text-bridgeink" strokeWidth={2.4} />
            </span>
            <span
              className={`inline-flex rotate-3 items-center gap-2 rounded-xl border-2 border-bridgeink bg-bridgeproof px-3 py-1.5 ${hardShadow}`}
            >
              <Trophy className="hidden h-4 w-4 text-bridgeink lg:block" strokeWidth={2.6} />
              <span className="text-sm font-extrabold uppercase tracking-[0.08em] text-bridgeink">{t("Career")}</span>
            </span>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.5 }}
          className="mt-12 flex flex-col items-start gap-4 sm:flex-row sm:items-center lg:mt-4 lg:justify-center"
        >
          <Link
            to="/register/student"
            className="group inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-full bg-bridgeaction px-7 text-base font-semibold text-white transition hover:bg-bridgeaction-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bridgejo"
          >
            <Trans
              t={t}
              i18nKey="Start your route<more> — it's free</more>"
              components={{ more: <span className="hidden sm:inline" /> }}
            />
            <ArrowRight className="h-4 w-4 text-bridgeproof transition group-hover:translate-x-0.5" aria-hidden />
          </Link>
          <Link
            to="/product"
            className="inline-flex min-h-[44px] items-center text-base font-semibold text-bridgeaction underline-offset-4 hover:underline"
          >
            {t("See every feature")}
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

function RoadStop({ stop, index }: { stop: Stop; index: number }) {
  const { t } = useTranslation("marketing");
  const below = index % 2 === 0;
  return (
    <motion.li
      variants={fadeUp}
      style={{ "--x": `${X[index]}%`, "--y": `${stopY(index)}px` } as React.CSSProperties}
      className="relative flex items-start gap-4 lg:absolute lg:left-[var(--x)] lg:top-[var(--y)] lg:block lg:h-0 lg:w-0"
    >
      <span
        aria-hidden
        className={`relative z-10 flex h-[68px] w-[68px] shrink-0 items-center justify-center rounded-full border-[2.5px] border-bridgeink bg-white lg:absolute lg:left-0 lg:top-0 lg:h-[78px] lg:w-[78px] lg:-translate-x-1/2 lg:-translate-y-1/2 ${hardShadow}`}
      >
        <StopArt art={stop.art} />
        <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-bridgeink bg-bridgeproof text-[13px] font-extrabold text-bridgeink">
          {index + 1}
        </span>
      </span>

      {/* The signpost between the stop and its card (desktop). */}
      <span
        aria-hidden
        className={`absolute left-0 hidden h-[20px] w-[3px] -translate-x-1/2 rounded-full bg-bridgeink lg:block ${
          below ? "top-[38px]" : "bottom-[38px]"
        }`}
      />

      <div
        data-road-card
        className={`relative min-w-0 flex-1 rounded-2xl border-2 border-bridgeink bg-white p-4 shadow-[4px_4px_0_theme(colors.bridgeink.DEFAULT)] lg:absolute lg:left-0 lg:w-[224px] ${
          below ? "lg:top-[58px]" : "lg:bottom-[58px]"
        } ${ANCHOR[index]}`}
      >
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-bridgeaction">
          {t("Stop {{n}}", { n: index + 1 })}
        </p>
        <h3 className="mt-1 text-lg font-extrabold leading-tight tracking-[-0.01em] text-bridgeink">{stop.title}</h3>
        <p className="mt-1.5 text-sm leading-snug text-bridgemuted">{stop.body}</p>
        <span
          className={`mt-3 inline-flex -rotate-2 items-center rounded-md border-2 border-bridgeink px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-[0.08em] ${stop.stickerClass}`}
        >
          {stop.sticker}
        </span>
      </div>
    </motion.li>
  );
}

function StopArt({ art }: { art: Art }) {
  if (art.kind === "jo") return <JoMascot size={52} />;
  if (art.kind === "face") return <PersonAvatar seed={art.seed} size={56} tone={art.tone} />;
  const Icon = art.icon;
  return (
    <span className={`flex h-[54px] w-[54px] items-center justify-center rounded-full ${art.className}`}>
      <Icon className="h-7 w-7" strokeWidth={2.2} />
    </span>
  );
}
