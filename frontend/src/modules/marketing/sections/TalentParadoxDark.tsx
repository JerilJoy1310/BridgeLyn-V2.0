import { motion } from "framer-motion";

const stats = [
  { value: "70%", label: "skill-employable", accent: "text-bridgeaction" },
  { value: "17%", label: "actually hired", accent: "text-bridgered" },
  { value: "83%", label: "still without offers", accent: "text-bridgeamber" },
];

export function TalentParadoxDark() {
  return (
    <section id="paradox" className="relative bg-white px-5 py-24 sm:px-6 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="max-w-4xl"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bridgeaction">
            The talent paradox · India
          </p>
          <h2 className="mt-3 text-4xl font-semibold leading-[1.02] tracking-tight text-bridgeink sm:text-6xl lg:text-7xl">
            India produces the{" "}
            <span className="text-bridgeaction">skills.</span>{" "}
            <br className="hidden sm:inline" />
            The system fails to{" "}
            <span className="relative">
              convert
              <svg
                className="absolute -bottom-1 left-0 h-2 w-full"
                viewBox="0 0 100 8"
                preserveAspectRatio="none"
                aria-hidden
              >
                <path
                  d="M0 6 Q 25 0 50 4 T 100 5"
                  fill="none"
                  stroke="#D92D20"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </span>{" "}
            them.
          </h2>
        </motion.div>

        <div className="mt-16 grid gap-10 sm:grid-cols-3 sm:gap-6">
          {stats.map((s, i) => (
            <motion.div
              key={s.value}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
            >
              <p
                className={`text-7xl font-semibold leading-none tracking-tightest sm:text-8xl ${s.accent}`}
              >
                {s.value}
              </p>
              <p className="mt-3 text-base text-stone-600 sm:text-lg">{s.label}</p>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-16 max-w-2xl rounded-2xl border-l-4 border-bridgeink bg-bridgecanvas p-6 sm:p-8"
        >
          <p className="text-lg font-medium leading-relaxed text-bridgeink sm:text-xl">
            The bottleneck isn't skill. It's{" "}
            <span className="bg-bridgeproof/20 px-1.5">visibility</span>,{" "}
            <span className="bg-bridgeaction/15 px-1.5">proof</span>, and{" "}
            <span className="bg-bridgeaction/10 px-1.5">conversion</span>{" "}
            — exactly the gap Bridgelyn closes.
          </p>
          <p className="mt-4 text-xs uppercase tracking-wider text-stone-500">
            India Skills Report 2026 · Unstop Talent Report 2025 · Mercer-Mettl 2025
          </p>
        </motion.div>
      </div>
    </section>
  );
}
