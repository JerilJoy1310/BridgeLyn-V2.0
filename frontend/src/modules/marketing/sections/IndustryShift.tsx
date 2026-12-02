import { motion } from "framer-motion";
import { Check, X } from "lucide-react";

import { Trans, fadeUp, useTranslation, type TFunction } from "@bridgelyn/maya-kit";

import { Backdrop } from "./Backdrop";

const oldPlaybook = (t: TFunction) => [
  t("Followers & connections"),
  t("Viral posts"),
  t("Personal branding"),
  t("Endless content"),
  t("Who you know"),
];

const bridgelynStandard = (t: TFunction) => [
  t("Verified skills"),
  t("Proof of work"),
  t("Real assessments"),
  t("Mentor validation"),
  t("Career outcomes"),
];

export function IndustryShift() {
  const { t } = useTranslation("marketing");
  return (
    <section className="relative isolate overflow-hidden bg-white px-5 py-24 sm:px-6 sm:py-32">
      <Backdrop tone="light" arcs="top-left" echo="bottom-right" sparks />
      <div className="mx-auto max-w-6xl">
        <motion.header
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-3xl text-center"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bridgeaction">
            {t("The industry shift")}
          </p>
          <h2 className="mt-3 text-4xl font-semibold leading-[1.05] tracking-tight text-bridgeink sm:text-5xl">
            <Trans
              t={t}
              i18nKey="Professional networks build <muted>visibility</muted>.<br/> Bridgelyn builds <hl>credibility</hl>."
              components={{
                muted: <span className="text-bridgemuted" />,
                br: <br className="hidden sm:block" />,
                hl: <span className="text-bridgeaction" />,
              }}
            />
          </h2>
          <p className="mt-4 text-lg text-stone-600">
            {t("One gets you seen. The other gets you trusted. Bridgelyn closes the missing half — with proof, not just presence.")}
          </p>
        </motion.header>

        <div className="mt-14 grid items-stretch gap-4 lg:grid-cols-[1fr_auto_1fr] lg:gap-0">
          {/* Old playbook — deliberately muted */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-60px" }}
            className="rounded-2xl border border-bridgecanvas-300 bg-bridgecanvas p-7 lg:rounded-r-none"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bridgemuted">
              {t("The old playbook")}
            </p>
            <ul className="mt-6 space-y-4">
              {oldPlaybook(t).map((item) => (
                <li key={item} className="flex items-center gap-3 text-base text-bridgemuted">
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-stone-200 text-stone-500">
                    <X className="h-4 w-4" />
                  </span>
                  <span className="line-through decoration-stone-300">{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* VS badge bridges the two cards on desktop */}
          <div className="relative z-10 grid place-items-center py-1 lg:px-4">
            <span className="grid h-14 w-14 place-items-center rounded-full border border-bridgecanvas-300 bg-white text-sm font-bold uppercase tracking-wider text-bridgeink shadow-xl">
              {t("vs")}
            </span>
          </div>

          {/* Bridgelyn standard — the elevated focal point */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-60px" }}
            className="relative overflow-hidden rounded-2xl border border-bridgeaction/30 p-7 text-white shadow-2xl lg:rounded-l-none"
            style={{ backgroundColor: "#0F2D21" }}
          >
            <p className="relative text-xs font-semibold uppercase tracking-[0.18em] text-bridgeaction-300">
              {t("The Bridgelyn standard")}
            </p>
            <ul className="relative mt-6 space-y-4">
              {bridgelynStandard(t).map((b) => (
                <li key={b} className="flex items-center gap-3 text-base font-medium text-white">
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-bridgeaction text-white">
                    <Check className="h-4 w-4" />
                  </span>
                  {b}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mx-auto mt-10 max-w-2xl text-center text-base text-stone-500"
        >
          <Trans
            t={t}
            i18nKey="Recruiters don't hire a follower count. They hire proof — <strong>that's what we measure.</strong>"
            components={{ strong: <span className="font-semibold text-bridgeink" /> }}
          />
        </motion.p>
      </div>
    </section>
  );
}
