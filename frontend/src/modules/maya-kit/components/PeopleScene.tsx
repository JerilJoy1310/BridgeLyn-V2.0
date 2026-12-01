import Box from "@mui/material/Box";

import { brand } from "../theme/tokens";
import { PersonAvatar } from "./PersonAvatar";

export interface PeopleSceneProps {
  /** 3 to 5 people; each seed always draws the same face. */
  seeds: string[];
  /** On a deep panel (default) or a light card. */
  onDark?: boolean;
  /** Width in px; the height follows at two thirds. */
  width?: number;
  /** Accessible summary ("Mentors on Bridgelyn"). Decorative when omitted. */
  label?: string;
  /** A stamp pinned to the lower right of the scene. */
  badge?: React.ReactNode;
}

// The people stand on a bridge: a quadratic arc across a 300 x 200 box.
const P0 = { x: 22, y: 176 };
const P1 = { x: 150, y: 24 };
const P2 = { x: 278, y: 176 };

const LAYOUT: Record<number, { t: number[]; size: number[] }> = {
  3: { t: [0.17, 0.5, 0.83], size: [64, 86, 64] },
  4: { t: [0.12, 0.38, 0.62, 0.88], size: [54, 72, 72, 54] },
  5: { t: [0.08, 0.29, 0.5, 0.71, 0.92], size: [46, 62, 82, 62, 46] },
};

function onArc(t: number) {
  const a = (1 - t) * (1 - t);
  const b = 2 * (1 - t) * t;
  const c = t * t;
  return { x: a * P0.x + b * P1.x + c * P2.x, y: a * P0.y + b * P1.y + c * P2.y };
}

/**
 * Maya Kit PeopleScene (ADR-025) — the line-drawn people of Bridgelyn standing
 * on a bridge arc, with a dashed deck and a few sparks of proof gold. Fills the
 * right-hand side of hero panels and empty spaces with people, never a blank.
 */
export function PeopleScene({ seeds, onDark = true, width = 300, label, badge }: PeopleSceneProps) {
  const people = seeds.slice(0, 5);
  const n = Math.max(3, people.length) as 3 | 4 | 5;
  while (people.length < 3) people.push(`bridgelyn-${people.length}`);
  const layout = LAYOUT[n];
  const line = onDark ? brand.actionOnDark : brand.action;
  const scale = width / 300;
  const height = Math.round(200 * scale);

  return (
    <Box
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      sx={{ position: "relative", width, height, flexShrink: 0 }}
    >
      <Box component="svg" viewBox="0 0 300 200" width={width} height={height} aria-hidden sx={{ position: "absolute", inset: 0, display: "block" }}>
        <path d={`M${P0.x} ${P0.y} Q${P1.x} ${P1.y} ${P2.x} ${P2.y}`} fill="none" stroke={line} strokeOpacity={0.55} strokeWidth={2} strokeDasharray="6 7" strokeLinecap="round" />
        <path d={`M${P0.x - 10} ${P0.y + 14} Q${P1.x} ${P1.y + 32} ${P2.x + 10} ${P2.y + 14}`} fill="none" stroke={line} strokeOpacity={0.22} strokeWidth={1.5} />
        <line x1={8} y1={194} x2={292} y2={194} stroke={line} strokeOpacity={0.3} strokeWidth={2} strokeLinecap="round" />
        {/* sparks */}
        <g stroke={brand.proof} strokeWidth={2} strokeLinecap="round">
          <path d="M40 40 v10 M35 45 h10" />
          <path d="M262 30 v8 M258 34 h8" />
          <path d="M228 98 v6 M225 101 h6" />
        </g>
        <circle cx={92} cy={22} r={3} fill={brand.proof} />
        <circle cx={196} cy={14} r={2.5} fill={line} fillOpacity={0.7} />
        <circle cx={18} cy={110} r={2} fill={line} fillOpacity={0.6} />
      </Box>
      {people.map((seed, i) => {
        const p = onArc(layout.t[i]);
        const size = Math.round(layout.size[i] * scale);
        return (
          <Box
            key={`${seed}-${i}`}
            sx={{
              position: "absolute",
              left: p.x * scale - size / 2,
              top: p.y * scale - size * 0.82,
              borderRadius: "50%",
              boxShadow: `0 0 0 3px ${onDark ? brand.deep : brand.white}`,
            }}
          >
            <PersonAvatar seed={seed} size={size} />
          </Box>
        );
      })}
      {badge ? <Box sx={{ position: "absolute", right: 0, bottom: -8 }}>{badge}</Box> : null}
    </Box>
  );
}
