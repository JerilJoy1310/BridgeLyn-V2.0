type Corner = "top-right" | "top-left" | "bottom-right" | "bottom-left";

interface BackdropProps {
  /** Light sections get green-grey lines, deep sections pale green ones. */
  tone?: "light" | "dark";
  /** Where the big bridge arcs sit; `none` leaves only the dots. */
  arcs?: Corner | "none";
  /** A second, smaller set of arcs in another corner. */
  echo?: Corner;
  /** A few proof-gold sparks near the edges. */
  sparks?: boolean;
}

const ARC_POSITION: Record<Corner, string> = {
  "top-right": "-right-40 -top-10 sm:-right-24",
  "top-left": "-left-48 -top-10 sm:-left-28",
  "bottom-right": "-bottom-16 -right-40 sm:-right-24",
  "bottom-left": "-bottom-16 -left-48 sm:-left-28",
};

const ECHO_POSITION: Record<Corner, string> = {
  "top-right": "-right-24 -top-6",
  "top-left": "-left-24 -top-6",
  "bottom-right": "-bottom-10 -right-24",
  "bottom-left": "-bottom-10 -left-24",
};

const TONE = {
  light: {
    dots: "bg-[radial-gradient(theme(colors.bridgeaction.DEFAULT/16%)_1.2px,transparent_1.7px)]",
    arcs: "text-bridgeaction opacity-[0.16]",
  },
  dark: {
    dots: "bg-[radial-gradient(theme(colors.bridgeaction.300/16%)_1.2px,transparent_1.7px)]",
    arcs: "text-bridgeaction-300 opacity-[0.2]",
  },
} as const;

/** Concentric bridge arcs, the motif of the logo and the sign-in pages. */
function Arcs({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 640 330" fill="none" stroke="currentColor" strokeWidth={2} className={className}>
      <path d="M20 330a300 300 0 0 1 600 0" />
      <path d="M90 330a230 230 0 0 1 460 0" />
      <path d="M160 330a160 160 0 0 1 320 0" />
      <path d="M230 330a90 90 0 0 1 180 0" />
      {/* Hangers between the two outer arcs, like a through-arch bridge. */}
      <path d="M170 110v52M245 72v40M320 30v70M395 72v40M470 110v52" strokeDasharray="4 6" />
    </svg>
  );
}

/**
 * The marketing pages' background (ADR-028): a dot grid that fades out, big
 * bridge arcs in a corner and a few gold sparks, so no section is a blank
 * colour. Decorative; sits behind the section's content (the section needs
 * `isolate` so the backdrop stays above its background colour).
 */
export function Backdrop({ tone = "light", arcs = "top-right", echo, sparks = false }: BackdropProps) {
  const t = TONE[tone];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div
        className={`absolute inset-0 [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent_92%)] ${t.dots}`}
      />
      {arcs !== "none" ? (
        <Arcs className={`absolute w-[520px] sm:w-[760px] ${ARC_POSITION[arcs]} ${t.arcs}`} />
      ) : null}
      {echo ? <Arcs className={`absolute w-[300px] sm:w-[380px] ${ECHO_POSITION[echo]} ${t.arcs}`} /> : null}
      {sparks ? (
        // Sparks stay off phones, where they would land on the text.
        <div className="hidden sm:block">
          <Spark className="left-[5%] top-[14%] h-4 w-4" />
          <Spark className="right-[7%] top-[24%] h-3.5 w-3.5" />
          <Spark className="right-[30%] top-[9%] h-3 w-3" />
          <span className="absolute left-[38%] top-[7%] h-2 w-2 rounded-full bg-bridgeproof" />
          <span className="absolute left-[3%] top-[62%] h-1.5 w-1.5 rounded-full bg-bridgeaction/40" />
        </div>
      ) : null}
    </div>
  );
}

function Spark({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={`absolute text-bridgeproof ${className}`}>
      <path d="M8 1v14M1 8h14" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" />
    </svg>
  );
}

