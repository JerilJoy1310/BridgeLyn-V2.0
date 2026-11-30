import { useRef } from "react";
import { MoveHorizontal } from "lucide-react";

import { PersonAvatar } from "@bridgelyn/maya-kit";

const examples = [
  { seed: "bl-20", name: "Aditi", proof: "Shipped a URL shortener with Django and Redis", stamp: "Verified · project", colour: "#5EE39B", tilt: "-rotate-2" },
  { seed: "bl-4", name: "Rahul", proof: "ATS score from 61 to 92 after Jo's résumé audit", stamp: "ATS 92", colour: "#FFC531", tilt: "rotate-1" },
  { seed: "bl-8", name: "Fatima", proof: "Endorsed for system design by a verified mentor", stamp: "Endorsed", colour: "#B9A6FF", tilt: "-rotate-1" },
  { seed: "bl-30", name: "Arjun", proof: "Led a six-person campus initiative on clean water", stamp: "Verified · initiative", colour: "#FFFFFF", tilt: "rotate-2" },
  { seed: "bl-27", name: "Meera", proof: "Finished a 12-week route to Data Analyst with Jo", stamp: "Route complete", colour: "#5EE39B", tilt: "-rotate-1" },
  { seed: "bl-36", name: "Vikram", proof: "Cleared a mock interview with a senior engineer", stamp: "Interview-ready", colour: "#FFC531", tilt: "rotate-1" },
];

/** The proof wall: a draggable strip of example proof cards. Scrolls natively too. */
export function ProofWall() {
  const strip = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number } | null>(null);

  return (
    <section className="grain relative overflow-hidden bg-[#08160F] py-24 text-white sm:py-32">
      <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-4 px-5 sm:px-6">
        <div>
          <h2 className="font-shout text-4xl font-extrabold uppercase leading-[0.95] tracking-[-0.03em] sm:text-6xl">
            The proof <span className="text-bridgeaction-300">wall.</span>
          </h2>
          <p className="mt-4 max-w-md text-base text-white/70">Examples of the proof students build on Bridgelyn.</p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-2 text-xs font-extrabold uppercase tracking-[0.14em] text-white/80" aria-hidden>
          <MoveHorizontal className="h-4 w-4" /> Drag
        </span>
      </div>

      <div
        ref={strip}
        tabIndex={0}
        aria-label="Examples of student proof. Scroll sideways to see more."
        className="mt-12 flex cursor-grab snap-x gap-6 overflow-x-auto px-5 pb-6 pt-4 [scrollbar-width:none] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bridgejo-300 active:cursor-grabbing sm:px-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))] [&::-webkit-scrollbar]:hidden"
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse" || !strip.current) return;
          drag.current = { x: e.clientX, left: strip.current.scrollLeft };
        }}
        onPointerMove={(e) => {
          if (!drag.current || !strip.current) return;
          strip.current.scrollLeft = drag.current.left - (e.clientX - drag.current.x);
        }}
        onPointerUp={() => {
          drag.current = null;
        }}
        onPointerLeave={() => {
          drag.current = null;
        }}
      >
        {examples.map((x) => (
          <article
            key={x.name}
            className={`flex w-[260px] shrink-0 snap-start select-none flex-col gap-4 rounded-3xl p-6 text-bridgeink sm:w-[300px] ${x.tilt}`}
            style={{ backgroundColor: x.colour }}
          >
            <div className="flex items-center gap-3">
              <PersonAvatar seed={x.seed} size={56} bg={x.colour === "#FFFFFF" ? "#EEF4F0" : "#FFFFFF"} />
              <span className="font-shout text-lg font-extrabold uppercase">{x.name}</span>
            </div>
            <p className="text-lg font-bold leading-snug">{x.proof}</p>
            <span className="mt-auto w-fit -rotate-2 rounded-lg border-2 border-bridgeink px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.06em]">
              {x.stamp}
            </span>
          </article>
        ))}
      </div>
    </section>
  );
}
