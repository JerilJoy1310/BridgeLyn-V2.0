import { motion, useReducedMotion } from "framer-motion";

const stats = [
  { value: "580", suffix: "M", label: "Indians aged 5–24", colour: "text-bridgeproof" },
  { value: "53", suffix: "K+", label: "colleges (53,461)", colour: "text-bridgeaction-300" },
  { value: "17", suffix: "%", label: "of graduates actually hired", colour: "text-bridgejo-300" },
];

/** Why it matters — three numbers, said loudly. */
export function WhyItMatters() {
  const reduce = useReducedMotion();
  return (
    <section className="grain relative bg-[#08160F] px-5 pb-24 text-white sm:px-6 sm:pb-32">
      <div className="mx-auto max-w-6xl border-t border-white/10 pt-20">
        <h2 className="font-shout text-4xl font-extrabold uppercase leading-[0.95] tracking-[-0.03em] sm:text-6xl">
          Why it <span className="text-bridgeproof">matters.</span>
        </h2>
        <dl className="mt-14 grid gap-10 sm:grid-cols-3">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: reduce ? 0 : 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
            >
              <dt className="sr-only">{s.label}</dt>
              <dd className={`font-shout text-7xl font-extrabold leading-none tracking-[-0.04em] sm:text-8xl ${s.colour}`}>
                {s.value}
                <span className="align-top text-3xl sm:text-4xl">{s.suffix}</span>
              </dd>
              <p className="mt-3 text-lg font-semibold text-white/80" aria-hidden>
                {s.label}
              </p>
            </motion.div>
          ))}
        </dl>
        <p className="mt-12 text-sm text-white/60">
          Sources: India Skills Report 2026 · Unstop Talent Report 2025 · Mercer-Mettl 2025
        </p>
      </div>
    </section>
  );
}
