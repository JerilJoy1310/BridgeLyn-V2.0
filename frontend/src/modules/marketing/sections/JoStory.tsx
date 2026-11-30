import { motion } from "framer-motion";
import {
  Compass,
  FileText,
  MessageSquare,
  Route,
  Target,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface JoCapability {
  icon: LucideIcon;
  tag: string;
  title: string;
  body: string;
  accent: string;
}

const caps: JoCapability[] = [
  {
    icon: Route,
    tag: "F-JO-01",
    title: "Career roadmaps that adapt.",
    body: "Jo plans week-by-week from your goals, skills, and constraints — and re-plans as you ship.",
    accent: "from-bridgeteal/20 to-transparent",
  },
  {
    icon: Target,
    tag: "F-JO-03",
    title: "Skill gap, ranked by priority.",
    body: "Not a generic curriculum. The exact 3 skills standing between you and the role you want.",
    accent: "from-bridgeblue/25 to-transparent",
  },
  {
    icon: FileText,
    tag: "F-JO-02",
    title: "Résumé reviewed in seconds.",
    body: "Quantified impact, structural fixes, keyword density tuned to your target role.",
    accent: "from-bridgeblue-300/20 to-transparent",
  },
  {
    icon: MessageSquare,
    tag: "F-JO-06",
    title: "Mock interviews on tap.",
    body: "Role-specific questions, follow-ups, and feedback — practise without burning real chances.",
    accent: "from-bridgeteal/15 to-transparent",
  },
];

export function JoStory() {
  return (
    <section
      id="jo"
      className="relative px-5 py-20 text-white sm:px-6 sm:py-28"
      style={{ backgroundColor: "#142B4F" }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,#000_30%,transparent_75%)]"
      />
      <div className="relative mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1fr,1.1fr] lg:gap-20">
        {/* Sticky left column */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bridgeteal">
            Jo · agentic AI companion
          </p>
          <h2 className="mt-3 text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            Not a chatbot.
            <br />
            A career{" "}
            <span className="text-bridgeblue-300">operator.</span>
          </h2>
          <p className="mt-5 max-w-md text-base text-white/70 sm:text-lg">
            Jo doesn't answer questions. It does the work — plans, audits,
            critiques, schedules — and tells you the next move that actually
            matters.
          </p>
          <p className="mt-8 inline-flex items-center gap-2 text-sm text-white/50">
            <Compass className="h-4 w-4" />
            Scroll to explore →
          </p>
        </div>

        {/* Scrolling capability cards */}
        <div className="flex flex-col gap-5">
          {caps.map((c, i) => (
            <motion.article
              key={c.tag}
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: i * 0.05 }}
              className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur transition hover:border-white/20 sm:p-8"
            >
              <div
                aria-hidden
                className={`pointer-events-none absolute -top-1/2 left-1/2 h-[300px] w-[300px] -translate-x-1/2 rounded-full bg-gradient-radial ${c.accent} blur-2xl`}
                style={{
                  background: `radial-gradient(circle, ${
                    c.accent.includes("teal")
                      ? "rgba(32,198,183,0.15)"
                      : c.accent.includes("violet")
                        ? "rgba(65,105,225,0.2)"
                        : c.accent.includes("pink")
                          ? "rgba(142,166,245,0.16)"
                          : "rgba(32,198,183,0.1)"
                  }, transparent 60%)`,
                }}
              />
              <div className="relative flex items-start gap-5">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/5">
                  <c.icon className="h-5 w-5 text-bridgeteal" aria-hidden />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/40">
                    {c.tag}
                  </p>
                  <h3 className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">
                    {c.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/70 sm:text-base">
                    {c.body}
                  </p>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
