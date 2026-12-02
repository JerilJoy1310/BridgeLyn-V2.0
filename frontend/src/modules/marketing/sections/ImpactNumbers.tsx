import { animate, motion, useInView, useMotionValue, useTransform } from "framer-motion";
import { useEffect, useRef } from "react";

import { PersonAvatar, Trans, useTranslation, type TFunction } from "@bridgelyn/maya-kit";

import { Backdrop } from "./Backdrop";

const CROWD = Array.from({ length: 18 }, (_, i) => `crowd-${i + 1}`);

const goals = (t: TFunction) => [
  { value: 50_000, label: t("students building their future"), accent: "text-bridgeproof" },
  { value: 5_000, label: t("organisations hiring top talent"), accent: "text-bridgeaction-300" },
  { value: 100, label: t("countries — global reach"), accent: "text-bridgeaction-300" },
  { value: 10_000, label: t("recognitions earned by students"), accent: "text-bridgeaction-300" },
];

export function ImpactNumbers() {
  const { t } = useTranslation("marketing");
  return (
    <section className="relative isolate overflow-hidden bg-bridgedeep px-5 py-24 text-white sm:px-6 sm:py-32">
      <Backdrop tone="dark" arcs="bottom-right" sparks />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(94,227,155,0.14),transparent_55%)]"
      />
      <div className="relative mx-auto max-w-6xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/50">
          {t("Impact goals · projected at scale")}
        </p>
        <h2 className="mt-3 text-4xl font-semibold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
          <Trans
            t={t}
            i18nKey="Built for the next <hl>580 million</hl> Indians under 24."
            components={{ hl: <span className="text-bridgeaction-300" /> }}
          />
        </h2>

        <div className="mt-16 grid gap-12 sm:grid-cols-2">
          {goals(t).map((g) => (
            <Stat key={g.value} value={g.value} label={g.label} accent={g.accent} />
          ))}
        </div>

        {/* The crowd it's built for: line-drawn students drifting past. */}
        <div
          aria-hidden
          className="mt-16 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
        >
          <div className="flex w-max gap-3 motion-safe:animate-marquee">
            {[...CROWD, ...CROWD].map((seed, i) => (
              <PersonAvatar key={`${seed}-${i}`} seed={seed} size={56} ring />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Stat({ value, label, accent }: { value: number; label: string; accent: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const mv = useMotionValue(0);
  const rounded = useTransform(mv, (latest) =>
    Math.round(latest).toLocaleString("en-IN"),
  );

  useEffect(() => {
    if (inView) {
      const controls = animate(mv, value, {
        duration: 2,
        ease: [0.22, 1, 0.36, 1],
      });
      return () => controls.stop();
    }
  }, [inView, mv, value]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6 }}
    >
      <p
        className={`text-6xl font-semibold leading-none tracking-tightest sm:text-7xl lg:text-8xl ${accent}`}
      >
        <motion.span ref={ref}>{rounded}</motion.span>
        <span className="text-white">+</span>
      </p>
      <p className="mt-4 max-w-xs text-base text-white/70 sm:text-lg">{label}</p>
    </motion.div>
  );
}
