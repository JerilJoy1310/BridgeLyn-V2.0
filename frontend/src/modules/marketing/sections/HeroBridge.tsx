import { SvgAvatar, useTranslation, type AvatarTone } from "@bridgelyn/maya-kit";

// A 1200 x 240 drawing: a through-arch bridge with a deck at y = 168.
const DECK = 168;
const RAIL = 150;

// Inner arch: centre (600, 222), radii 360 x 160. Hangers drop from it to the rail.
function innerArchY(x: number): number {
  const dx = (x - 600) / 360;
  return 222 - 160 * Math.sqrt(Math.max(0, 1 - dx * dx));
}
const HANGERS = Array.from({ length: 13 }, (_, i) => 300 + i * 50);

interface Walker {
  x: number;
  r: number;
  seed: string;
  tone?: AvatarTone;
  tag?: { text: string; width: number; fill: string; stroke: string; ink: string };
}

// The student from the hero passport (bl-20), her mentor (bl-11) and a recruiter (bl-30)
// cross with friends from campus to career, collecting stamps on the way.
const WALKERS: Walker[] = [
  { x: 165, r: 27, seed: "bl-4" },
  { x: 285, r: 29, seed: "bl-8" },
  {
    x: 405,
    r: 32,
    seed: "bl-20",
    tone: "proof",
    tag: { text: "VERIFIED", width: 92, fill: "fill-bridgeproof", stroke: "stroke-bridgeink", ink: "fill-bridgeink" },
  },
  {
    x: 535,
    r: 29,
    seed: "bl-27",
    tag: { text: "+50 XP", width: 74, fill: "fill-bridgeproof", stroke: "stroke-bridgeink", ink: "fill-bridgeink" },
  },
  {
    x: 665,
    r: 34,
    seed: "bl-11",
    tone: "jo",
    tag: { text: "ENDORSED", width: 98, fill: "fill-white", stroke: "stroke-bridgejo", ink: "fill-bridgejo-700" },
  },
  { x: 795, r: 29, seed: "bl-36" },
  {
    x: 920,
    r: 32,
    seed: "bl-30",
    tone: "action",
    tag: { text: "HIRED", width: 68, fill: "fill-bridgeproof", stroke: "stroke-bridgeink", ink: "fill-bridgeink" },
  },
  { x: 1045, r: 27, seed: "bl-31" },
];

/**
 * Home hero art (ADR-028): Bridgelyn's bridge drawn as a cartoon, with
 * line-drawn students crossing from campus to career and picking up stamps.
 * Scales with the page; on phones it crops to the middle of the bridge.
 */
export function HeroBridge() {
  const { t } = useTranslation("marketing");
  return (
    <div className="relative">
      <p className="sr-only">
        {t("Illustration: students cross a bridge from campus to career, collecting Verified, XP, Endorsed and Hired stamps on the way.")}
      </p>
      <svg
        aria-hidden
        viewBox="0 0 1200 240"
        preserveAspectRatio="xMidYMax slice"
        className="block h-[150px] w-full overflow-visible sm:h-auto"
        fill="none"
      >
        {/* Water under the bridge. */}
        <g className="stroke-bridgeaction/30" strokeWidth={2.5} strokeLinecap="round">
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d={`M${40 + i * 98} 232 q 12 -7 24 0 t 24 0`} />
          ))}
        </g>

        {/* Piers and abutments. */}
        <g className="fill-bridgecanvas-200 stroke-bridgedeep" strokeWidth={3}>
          <rect x={12} y={DECK + 6} width={46} height={48} rx={6} />
          <rect x={1142} y={DECK + 6} width={46} height={48} rx={6} />
        </g>

        {/* The arch. */}
        <path d="M200 222 A400 185 0 0 1 1000 222" className="stroke-bridgedeep" strokeWidth={6} strokeLinecap="round" />
        <path d="M240 222 A360 160 0 0 1 960 222" className="stroke-bridgeaction" strokeWidth={3} strokeLinecap="round" />
        <g className="stroke-bridgeaction/60" strokeWidth={2}>
          {HANGERS.map((x) => (
            <path key={x} d={`M${x} ${innerArchY(x).toFixed(1)} V${RAIL}`} />
          ))}
        </g>

        {/* Railing and deck. */}
        <path d={`M14 ${RAIL} H1186`} className="stroke-bridgeink" strokeWidth={2} />
        <g className="stroke-bridgeink/50" strokeWidth={2}>
          {Array.from({ length: 24 }, (_, i) => (
            <path key={i} d={`M${24 + i * 50} ${RAIL} V${DECK}`} />
          ))}
        </g>
        <path d={`M8 ${DECK} H1192`} className="stroke-bridgedeep" strokeWidth={9} strokeLinecap="round" />
        <path d={`M8 ${DECK + 3} H1192`} className="stroke-bridgeproof" strokeWidth={1.5} strokeDasharray="14 12" />

        {/* Campus sign and career flag. */}
        <g>
          <path d={`M60 ${DECK} V86`} className="stroke-bridgeink" strokeWidth={3} strokeLinecap="round" />
          <g transform="rotate(-4 60 74)">
            <rect x={14} y={60} width={92} height={28} rx={7} className="fill-white stroke-bridgeink" strokeWidth={2.5} />
            <text x={60} y={79} textAnchor="middle" className="fill-bridgeink" fontSize={13} fontWeight={800} letterSpacing={1}>
              CAMPUS
            </text>
          </g>
          <path d={`M1122 ${DECK} V56`} className="stroke-bridgeink" strokeWidth={3} strokeLinecap="round" />
          <g transform="rotate(3 1160 74)">
            <path d="M1122 56 H1198 L1188 74 L1198 92 H1122 Z" className="fill-bridgeproof stroke-bridgeink" strokeWidth={2.5} />
            <text x={1155} y={79} textAnchor="middle" className="fill-bridgeink" fontSize={12} fontWeight={800} letterSpacing={0.8}>
              CAREER
            </text>
          </g>
        </g>

        {/* The people crossing, each bobbing gently on its own beat. */}
        {WALKERS.map((w, i) => {
          const cy = DECK - w.r - 3;
          return (
            <g key={w.seed} className="motion-safe:animate-float" style={{ animationDelay: `${(i % 4) * 0.5}s` }}>
              <ellipse cx={w.x} cy={DECK - 1} rx={w.r * 0.8} ry={4} className="fill-bridgeink/15" />
              <SvgAvatar seed={w.seed} cx={w.x} cy={cy} r={w.r} tone={w.tone} />
              {w.tag ? (
                <g transform={`rotate(-5 ${w.x} ${cy - w.r - 20})`}>
                  <rect
                    x={w.x - w.tag.width / 2}
                    y={cy - w.r - 36}
                    width={w.tag.width}
                    height={26}
                    rx={7}
                    className={`${w.tag.fill} ${w.tag.stroke}`}
                    strokeWidth={2.5}
                  />
                  <text
                    x={w.x}
                    y={cy - w.r - 18}
                    textAnchor="middle"
                    className={w.tag.ink}
                    fontSize={12.5}
                    fontWeight={800}
                    letterSpacing={0.8}
                  >
                    {w.tag.text}
                  </text>
                </g>
              ) : null}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
