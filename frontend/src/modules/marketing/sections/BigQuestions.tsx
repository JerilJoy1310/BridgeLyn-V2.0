import { motion, useReducedMotion } from "framer-motion";

const questions = [
  { pre: "Why does a degree still speak louder than ", hi: "what you've built", post: "?" },
  { pre: "Why do only ", hi: "17%", post: " actually get hired?" },
  { pre: "What if your ", hi: "proof", post: " did the talking?" },
];

/** Three big questions — the "why now" of Bridgelyn (anchor: #paradox). */
export function BigQuestions() {
  const reduce = useReducedMotion();
  return (
    <section id="paradox" className="grain relative bg-[#08160F] px-5 py-24 text-white sm:px-6 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <h2 className="font-shout text-sm font-bold uppercase tracking-[0.14em] text-bridgeaction-300">
          Big questions
        </h2>
        <ol className="mt-10 space-y-10 sm:space-y-12">
          {questions.map((q, i) => (
            <motion.li
              key={q.hi}
              initial={{ opacity: 0, y: reduce ? 0 : 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="flex gap-4 sm:gap-8"
            >
              <span className="mt-2 font-shout text-sm font-bold text-white/50 sm:mt-4 sm:text-base" aria-hidden>
                0{i + 1}
              </span>
              <p className="text-3xl font-extrabold leading-[1.1] tracking-[-0.03em] sm:text-5xl lg:text-6xl">
                {q.pre}
                <span className="text-bridgeproof">{q.hi}</span>
                {q.post}
              </p>
            </motion.li>
          ))}
        </ol>
        <p className="mt-12 text-sm text-white/60">
          17% hired: India Skills Report 2026 · Unstop Talent Report 2025 · Mercer-Mettl 2025
        </p>
      </div>
    </section>
  );
}
