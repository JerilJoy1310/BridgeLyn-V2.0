import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import { PersonAvatar, type AvatarTone } from "@bridgelyn/maya-kit";

import { Backdrop } from "./Backdrop";

interface Question {
  pre: string;
  hi: string;
  post: string;
  seed: string;
  tone: AvatarTone;
  who: string;
}

// The hook: three questions students ask, each said aloud by a line-drawn
// student in a speech bubble, then answered by Bridgelyn.
const QUESTIONS: Question[] = [
  {
    pre: "Why does a degree still speak louder than ",
    hi: "what you've built",
    post: "?",
    seed: "bl-8",
    tone: "action",
    who: "Final-year student",
  },
  { pre: "Why do only ", hi: "17%", post: " actually get hired?", seed: "bl-27", tone: "proof", who: "Graduate, still applying" },
  { pre: "What if your ", hi: "proof", post: " did the talking?", seed: "bl-20", tone: "jo", who: "Self-taught builder" },
];

const hardShadow = "shadow-[5px_5px_0_theme(colors.bridgeink.DEFAULT)]";

/**
 * Home "big questions" (the hook): students ask, in cartoon speech bubbles,
 * why a degree outranks what they've built and why so few get hired;
 * Bridgelyn answers "What's your proof? Let's build it."
 */
export function BigQuestions() {
  const reduce = useReducedMotion();
  const rise = (delay: number) => ({
    initial: { opacity: 0, y: reduce ? 0 : 18 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-60px" },
    transition: { duration: 0.5, delay: reduce ? 0 : delay },
  });

  return (
    <section
      id="big-questions"
      aria-labelledby="big-questions-title"
      className="relative isolate overflow-hidden bg-bridgecanvas px-5 py-20 sm:px-6 sm:py-28"
    >
      <Backdrop tone="light" arcs="top-left" echo="bottom-right" sparks />
      <div className="mx-auto max-w-6xl">
        <motion.header {...rise(0)} className="max-w-3xl">
          <h2
            id="big-questions-title"
            className="text-xs font-semibold uppercase tracking-[0.18em] text-bridgeaction"
          >
            Big questions
          </h2>
          <p className="mt-3 text-lg leading-relaxed text-bridgemuted">
            Every student we meet is asking at least one of these.
          </p>
        </motion.header>

        <ol className="mt-12 space-y-10 sm:space-y-12">
          {QUESTIONS.map((q, i) => {
            const right = i % 2 === 1;
            return (
              <motion.li
                key={q.hi}
                {...rise(0.08 * i)}
                className={`flex flex-col items-start gap-3 sm:flex-row sm:items-end sm:gap-5 ${
                  right ? "sm:flex-row-reverse" : ""
                }`}
              >
                <figure className="flex shrink-0 items-center gap-2.5 sm:flex-col sm:gap-1.5">
                  <PersonAvatar seed={q.seed} size={64} tone={q.tone} ring />
                  <figcaption className="text-[11px] font-semibold uppercase tracking-[0.12em] text-bridgemuted">
                    {q.who}
                  </figcaption>
                </figure>

                <div
                  className={`relative max-w-3xl rounded-[28px] border-2 border-bridgeink bg-white px-5 pb-5 pt-6 sm:px-8 sm:pb-7 sm:pt-8 ${hardShadow}`}
                >
                  <span className="absolute -top-3.5 left-5 rounded-full border-2 border-bridgeink bg-bridgeproof px-2.5 py-0.5 text-xs font-extrabold tabular-nums text-bridgeink sm:left-8">
                    0{i + 1}
                  </span>
                  <p className="text-[26px] font-extrabold leading-[1.1] tracking-[-0.03em] text-bridgeink sm:text-4xl lg:text-5xl">
                    {q.pre}
                    <span className="mark-proof">{q.hi}</span>
                    {q.post}
                  </p>
                  {/* The bubble's tail, pointing at whoever is asking (from `sm`). */}
                  <span
                    aria-hidden
                    className={`absolute bottom-6 hidden h-4 w-4 rotate-45 bg-white sm:block ${
                      right
                        ? "-right-[10px] border-r-2 border-t-2 border-bridgeink"
                        : "-left-[10px] border-b-2 border-l-2 border-bridgeink"
                    }`}
                  />
                </div>
              </motion.li>
            );
          })}
        </ol>

        {/* Bridgelyn answers. */}
        <motion.div {...rise(0.2)} className="mt-14 flex flex-col items-start gap-5 sm:mt-16 sm:items-center">
          <div
            className="flex items-center gap-4 rounded-[28px] border-2 border-bridgeink bg-bridgedeep px-5 py-4 text-white shadow-[5px_5px_0_theme(colors.bridgeproof.DEFAULT)] sm:px-8 sm:py-5"
          >
            <img src="/favicon.svg" alt="Bridgelyn" width={48} height={48} className="h-12 w-12 shrink-0 rounded-xl" />
            <p className="text-2xl font-extrabold leading-tight tracking-[-0.02em] sm:text-4xl">
              What's your proof? <span className="text-bridgeproof">Let's build it.</span>
            </p>
          </div>
          <Link
            to="/register/student"
            className="group inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-full bg-bridgeaction px-7 text-base font-semibold text-white transition hover:bg-bridgeaction-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bridgejo"
          >
            Start building your proof
            <ArrowRight className="h-4 w-4 text-bridgeproof transition group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </motion.div>

        <p className="mt-10 text-xs text-bridgemuted">
          17% hired: India Skills Report 2026 · Unstop Talent Report 2025 · Mercer-Mettl 2025
        </p>
      </div>
    </section>
  );
}
