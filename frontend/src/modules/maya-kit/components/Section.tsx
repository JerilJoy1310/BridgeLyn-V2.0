import { motion } from "framer-motion";

import { fadeUp, stagger } from "../motion/variants";

interface SectionProps {
  id?: string;
  eyebrow?: string;
  title?: string;
  intro?: string;
  align?: "left" | "center";
  className?: string;
  children: React.ReactNode;
}

export function Section({
  id,
  eyebrow,
  title,
  intro,
  align = "left",
  className = "",
  children,
}: SectionProps) {
  const alignClass = align === "center" ? "items-center text-center" : "items-start";
  return (
    <motion.section
      id={id}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-80px" }}
      variants={stagger}
      className={`relative px-5 py-16 sm:px-6 sm:py-24 ${className}`}
    >
      <div className={`mx-auto flex max-w-6xl flex-col gap-10 sm:gap-12 ${alignClass}`}>
        {(eyebrow || title || intro) && (
          <header
            className={`flex flex-col gap-3 ${align === "center" ? "max-w-2xl" : "max-w-3xl"}`}
          >
            {eyebrow ? (
              <motion.span
                variants={fadeUp}
                className="text-xs font-semibold uppercase tracking-[0.18em] text-bridgeaction"
              >
                {eyebrow}
              </motion.span>
            ) : null}
            {title ? (
              <motion.h2
                variants={fadeUp}
                className="font-display text-3xl font-semibold leading-tight tracking-tight text-bridgeink sm:text-4xl"
              >
                {title}
              </motion.h2>
            ) : null}
            {intro ? (
              <motion.p variants={fadeUp} className="text-base leading-relaxed text-stone-600 sm:text-lg">
                {intro}
              </motion.p>
            ) : null}
          </header>
        )}
        <div className="w-full">{children}</div>
      </div>
    </motion.section>
  );
}
