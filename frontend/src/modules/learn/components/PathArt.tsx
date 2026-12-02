import type { ReactNode } from "react";

import { Box, brand, SvgAvatar } from "@bridgelyn/maya-kit";

export interface PathArtProps {
  /**
   * Which scene to draw: git, python, dsa, system, genai, security, mentor, backend,
   * frontend, data, ai, devops, research, career, java, javascript, sql, cloud, mobile,
   * testing, design, dataeng, linux or embedded. Unknown names fall back to career.
   */
  art: string;
  /** Seeds the learner's face, so each path has its own character. */
  seed: string;
  height?: number;
}

const DARK = brand.deep;
const PANEL = brand.deep700;
const EDGE = brand.deep600;
const GO = brand.actionOnDark;
const GOLD = brand.proof;
const JO = brand.jo300;
const SOFT = brand.mutedOnDark;
const WHITE = brand.white;

/** A few text-like lines inside a window. */
function Lines({ x, y, widths, colors }: { x: number; y: number; widths: number[]; colors: string[] }) {
  return (
    <>
      {widths.map((w, i) => (
        <rect key={i} x={x} y={y + i * 13} width={w} height={6} rx={3} fill={colors[i % colors.length]} />
      ))}
    </>
  );
}

function Window({ x, y, w, h, children }: { x: number; y: number; w: number; h: number; children?: ReactNode }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={10} fill={PANEL} stroke={EDGE} strokeWidth={2} />
      <circle cx={x + 12} cy={y + 11} r={3.5} fill={GOLD} />
      <circle cx={x + 23} cy={y + 11} r={3.5} fill={GO} />
      <circle cx={x + 34} cy={y + 11} r={3.5} fill={JO} />
      {children}
    </g>
  );
}

function Spark({ x, y, size = 8, color = GOLD }: { x: number; y: number; size?: number; color?: string }) {
  const s = size;
  return (
    <path
      d={`M${x} ${y - s} L${x + s * 0.3} ${y - s * 0.3} L${x + s} ${y} L${x + s * 0.3} ${y + s * 0.3} L${x} ${y + s} L${x - s * 0.3} ${y + s * 0.3} L${x - s} ${y} L${x - s * 0.3} ${y - s * 0.3} Z`}
      fill={color}
    />
  );
}

const SCENES: Record<string, ReactNode> = {
  git: (
    <g>
      <line x1={140} y1={100} x2={300} y2={100} stroke={GO} strokeWidth={5} strokeLinecap="round" />
      <path d="M182 100 C196 100 196 58 214 58 L248 58 C266 58 266 100 280 100" fill="none" stroke={JO} strokeWidth={5} strokeLinecap="round" />
      {[150, 182, 280].map((cx) => (
        <circle key={cx} cx={cx} cy={100} r={9} fill={DARK} stroke={GO} strokeWidth={4} />
      ))}
      {[222, 248].map((cx) => (
        <circle key={cx} cx={cx} cy={58} r={9} fill={DARK} stroke={JO} strokeWidth={4} />
      ))}
      <path d="M280 91 V64 L298 70 L280 77" fill={GOLD} stroke={GOLD} strokeWidth={2} strokeLinejoin="round" />
      <Spark x={160} y={40} size={7} />
    </g>
  ),
  python: (
    <g>
      <Window x={140} y={24} w={156} h={100}>
        <Lines x={154} y={44} widths={[70, 104, 54, 88, 40]} colors={[GO, WHITE, JO, GOLD, SOFT]} />
      </Window>
      <circle cx={282} cy={118} r={16} fill={GOLD} />
      <path d="M277 110 L290 118 L277 126 Z" fill={DARK} />
    </g>
  ),
  dsa: (
    <g stroke={SOFT} strokeWidth={3}>
      <line x1={220} y1={36} x2={184} y2={74} />
      <line x1={220} y1={36} x2={256} y2={74} />
      <line x1={184} y1={74} x2={164} y2={112} />
      <line x1={184} y1={74} x2={204} y2={112} />
      <line x1={256} y1={74} x2={236} y2={112} />
      <line x1={256} y1={74} x2={276} y2={112} />
      <circle cx={220} cy={36} r={13} fill={GOLD} stroke="none" />
      <circle cx={184} cy={74} r={12} fill={GO} stroke="none" />
      <circle cx={256} cy={74} r={12} fill={GO} stroke="none" />
      {[164, 204, 236, 276].map((cx) => (
        <circle key={cx} cx={cx} cy={112} r={10} fill={JO} stroke="none" />
      ))}
    </g>
  ),
  system: (
    <g>
      <path d="M190 52 a16 16 0 0 1 22 -22 a20 20 0 0 1 36 6 a14 14 0 0 1 4 28 h-58 a12 12 0 0 1 -4 -12 Z" fill={JO} />
      {[150, 202, 254].map((x) => (
        <g key={x}>
          <line x1={x + 21} y1={92} x2={222} y2={66} stroke={SOFT} strokeWidth={2.5} strokeDasharray="4 5" />
          <rect x={x} y={92} width={42} height={36} rx={7} fill={PANEL} stroke={GO} strokeWidth={2.5} />
          <circle cx={x + 10} cy={103} r={3} fill={GOLD} />
          <rect x={x + 17} y={100} width={18} height={5} rx={2.5} fill={SOFT} />
          <rect x={x + 8} y={114} width={27} height={5} rx={2.5} fill={SOFT} />
        </g>
      ))}
    </g>
  ),
  genai: (
    <g>
      <path d="M146 30 h112 a12 12 0 0 1 12 12 v18 a12 12 0 0 1 -12 12 h-90 l-14 12 v-12 h-8 a12 12 0 0 1 -12 -12 v-18 a12 12 0 0 1 12 -12 Z" fill={JO} />
      <Lines x={160} y={44} widths={[84, 56]} colors={[DARK]} />
      <path d="M186 84 h100 a12 12 0 0 1 12 12 v14 a12 12 0 0 1 -12 12 h-6 v12 l-14 -12 h-80 a12 12 0 0 1 -12 -12 v-14 a12 12 0 0 1 12 -12 Z" fill={GO} />
      <Lines x={200} y={96} widths={[70, 46]} colors={[DARK]} />
      <Spark x={292} y={34} size={10} />
      <Spark x={150} y={104} size={6} color={WHITE} />
    </g>
  ),
  security: (
    <g>
      <path d="M215 26 L258 40 V78 C258 104 240 120 215 130 C190 120 172 104 172 78 V40 Z" fill={GO} />
      <path d="M196 78 L210 92 L236 64" fill="none" stroke={DARK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={280} cy={96} r={11} fill="none" stroke={GOLD} strokeWidth={5} />
      <path d="M280 107 V128 M280 120 h8 M280 126 h6" stroke={GOLD} strokeWidth={5} strokeLinecap="round" />
      <Spark x={156} y={40} size={7} color={JO} />
    </g>
  ),
  mentor: (
    <g>
      <rect x={150} y={36} width={58} height={26} rx={12} fill={GOLD} />
      <Lines x={160} y={44} widths={[38]} colors={[DARK]} />
      <rect x={214} y={70} width={52} height={24} rx={12} fill={JO} />
      <Lines x={224} y={78} widths={[32]} colors={[DARK]} />
      <rect x={156} y={100} width={84} height={30} rx={8} fill={PANEL} stroke={EDGE} strokeWidth={2} />
      <path d="M164 112 l5 5 l9 -10 M190 112 l5 5 l9 -10 M216 112 l5 5 l9 -10" fill="none" stroke={GO} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  backend: (
    <g>
      <ellipse cx={188} cy={46} rx={34} ry={11} fill={GO} />
      <path d="M154 46 V112 a34 11 0 0 0 68 0 V46" fill={GO} />
      <path d="M154 70 a34 11 0 0 0 68 0 M154 92 a34 11 0 0 0 68 0" fill="none" stroke={DARK} strokeWidth={3} />
      <ellipse cx={188} cy={46} rx={34} ry={11} fill={GO} stroke={DARK} strokeWidth={3} />
      <path d="M252 58 L236 80 L252 102 M276 58 L292 80 L276 102" fill="none" stroke={GOLD} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      <Spark x={264} y={120} size={6} color={JO} />
    </g>
  ),
  frontend: (
    <g>
      <Window x={140} y={24} w={156} h={104}>
        <rect x={152} y={36} width={132} height={12} rx={4} fill={GO} />
        <rect x={152} y={56} width={56} height={44} rx={6} fill={JO} />
        <Lines x={216} y={58} widths={[66, 50, 60]} colors={[WHITE, SOFT]} />
      </Window>
      <path d="M262 92 L262 124 L270 116 L276 128 L282 125 L276 113 L287 113 Z" fill={GOLD} stroke={DARK} strokeWidth={2} strokeLinejoin="round" />
    </g>
  ),
  data: (
    <g>
      <path d="M146 26 V124 H296" fill="none" stroke={SOFT} strokeWidth={3} strokeLinecap="round" />
      <rect x={160} y={84} width={20} height={40} rx={4} fill={GO} />
      <rect x={188} y={62} width={20} height={62} rx={4} fill={JO} />
      <rect x={216} y={44} width={20} height={80} rx={4} fill={GO} />
      <rect x={244} y={70} width={20} height={54} rx={4} fill={GOLD} />
      <circle cx={268} cy={44} r={15} fill="none" stroke={WHITE} strokeWidth={5} />
      <path d="M279 55 L292 68" stroke={WHITE} strokeWidth={6} strokeLinecap="round" />
    </g>
  ),
  ai: (
    <g stroke={SOFT} strokeWidth={2}>
      {[40, 78, 116].flatMap((y1) => [34, 64, 94, 124].map((y2) => <line key={`a${y1}-${y2}`} x1={158} y1={y1} x2={222} y2={y2} />))}
      {[34, 64, 94, 124].flatMap((y1) => [58, 100].map((y2) => <line key={`b${y1}-${y2}`} x1={222} y1={y1} x2={284} y2={y2} />))}
      {[40, 78, 116].map((cy) => (
        <circle key={`i${cy}`} cx={158} cy={cy} r={10} fill={GO} stroke="none" />
      ))}
      {[34, 64, 94, 124].map((cy) => (
        <circle key={`h${cy}`} cx={222} cy={cy} r={9} fill={JO} stroke="none" />
      ))}
      {[58, 100].map((cy) => (
        <circle key={`o${cy}`} cx={284} cy={cy} r={11} fill={GOLD} stroke="none" />
      ))}
    </g>
  ),
  devops: (
    <g>
      <path d="M186 78 C186 52 150 52 150 78 C150 104 186 104 186 78 C186 52 222 52 222 78 C222 104 186 104 186 78 Z" fill="none" stroke={GO} strokeWidth={7} strokeLinejoin="round" />
      <path d="M222 78 C222 52 258 52 258 78" fill="none" stroke={JO} strokeWidth={7} strokeLinecap="round" />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={236 + i * 0} y={92 + i * 12} width={52 - i * 0} height={10} rx={3} fill={i === 1 ? GOLD : PANEL} stroke={EDGE} strokeWidth={1.5} />
      ))}
      <path d="M262 46 a10 10 0 0 1 14 -12 a13 13 0 0 1 22 6 a9 9 0 0 1 0 18 h-34 a8 8 0 0 1 -2 -12 Z" fill={WHITE} fillOpacity={0.85} />
    </g>
  ),
  research: (
    <g>
      <rect x={150} y={28} width={86} height={100} rx={8} fill={PANEL} stroke={EDGE} strokeWidth={2} />
      <Lines x={162} y={42} widths={[60, 48, 62, 40, 54, 36]} colors={[WHITE, SOFT, SOFT, GO, SOFT, JO]} />
      <circle cx={262} cy={74} r={22} fill={brand.jo50} fillOpacity={0.25} stroke={GOLD} strokeWidth={6} />
      <path d="M278 91 L296 110" stroke={GOLD} strokeWidth={8} strokeLinecap="round" />
      <Spark x={254} y={66} size={6} color={WHITE} />
    </g>
  ),
  career: (
    <g>
      <path d="M150 124 H186 V102 H218 V80 H250 V58 H284" fill="none" stroke={GO} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
      <path d="M284 58 V26 L302 32 L284 40" fill={GOLD} stroke={GOLD} strokeWidth={2} strokeLinejoin="round" />
      <rect x={156} y={52} width={46} height={34} rx={6} fill={GOLD} />
      <path d="M170 52 V45 a4 4 0 0 1 4 -4 h10 a4 4 0 0 1 4 4 V52" fill="none" stroke={GOLD} strokeWidth={4} />
      <rect x={156} y={64} width={46} height={4} fill={DARK} fillOpacity={0.35} />
      <Spark x={234} y={34} size={7} color={JO} />
    </g>
  ),
  java: (
    <g>
      <rect x={180} y={26} width={72} height={46} rx={6} fill={PANEL} stroke={GO} strokeWidth={2.5} />
      <rect x={180} y={26} width={72} height={14} rx={6} fill={GO} />
      <Lines x={188} y={48} widths={[44, 56]} colors={[WHITE, SOFT]} />
      <path d="M177 96 V86 H255 V96 M216 86 V82" fill="none" stroke={SOFT} strokeWidth={2.5} />
      <path d="M216 72 L224 82 H208 Z" fill={DARK} stroke={SOFT} strokeWidth={2.5} strokeLinejoin="round" />
      {[146, 224].map((x) => (
        <g key={x}>
          <rect x={x} y={96} width={62} height={34} rx={6} fill={PANEL} stroke={JO} strokeWidth={2.5} />
          <Lines x={x + 8} y={106} widths={[40, 30]} colors={[WHITE, SOFT]} />
        </g>
      ))}
      <path d="M296 30 q-8 0 -8 8 v8 q0 6 -6 6 q6 0 6 6 v8 q0 8 8 8" fill="none" stroke={GOLD} strokeWidth={4} strokeLinecap="round" />
    </g>
  ),
  javascript: (
    <g>
      <circle cx={200} cy={76} r={36} fill="none" stroke={GO} strokeWidth={6} />
      {[
        [200, 40],
        [236, 76],
        [200, 112],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={7} fill={JO} />
      ))}
      <path d="M184 68 h14 M184 84 h14 M204 62 l14 14 l-14 14" fill="none" stroke={GOLD} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={254} y={36 + i * 26} width={42} height={18} rx={5} fill={i === 0 ? JO : PANEL} stroke={EDGE} strokeWidth={2} />
          <rect x={262} y={42 + i * 26} width={24} height={6} rx={3} fill={i === 0 ? DARK : SOFT} />
        </g>
      ))}
    </g>
  ),
  sql: (
    <g>
      <rect x={146} y={30} width={104} height={92} rx={8} fill={PANEL} stroke={EDGE} strokeWidth={2} />
      <rect x={146} y={30} width={104} height={18} rx={8} fill={GO} />
      {[180, 214].map((x) => (
        <line key={x} x1={x} y1={48} x2={x} y2={122} stroke={EDGE} strokeWidth={2} />
      ))}
      {[66, 84, 104].map((y) => (
        <line key={y} x1={146} y1={y} x2={250} y2={y} stroke={EDGE} strokeWidth={2} />
      ))}
      <rect x={150} y={70} width={96} height={11} rx={3} fill={GOLD} />
      <circle cx={270} cy={62} r={20} fill={JO} fillOpacity={0.85} />
      <circle cx={288} cy={86} r={20} fill={GO} fillOpacity={0.85} />
    </g>
  ),
  cloud: (
    <g>
      <path d="M178 88 a20 20 0 0 1 6 -38 a26 26 0 0 1 48 -10 a22 22 0 0 1 40 14 a18 18 0 0 1 -2 34 Z" fill={WHITE} fillOpacity={0.9} />
      <path d="M224 82 V54 M212 66 l12 -12 l12 12" fill="none" stroke={DARK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      <line x1={180} y1={118} x2={266} y2={118} stroke={SOFT} strokeWidth={2.5} strokeDasharray="4 5" />
      {[180, 223, 266].map((x, i) => (
        <g key={x}>
          <path d={`M${x} 128 c-8 -10 -10 -14 -10 -18 a10 10 0 0 1 20 0 c0 4 -2 8 -10 18 Z`} fill={[GO, GOLD, JO][i]} />
          <circle cx={x} cy={110} r={3.5} fill={DARK} />
        </g>
      ))}
    </g>
  ),
  mobile: (
    <g>
      <rect x={176} y={20} width={64} height={116} rx={12} fill={PANEL} stroke={GO} strokeWidth={3} />
      <rect x={198} y={26} width={20} height={5} rx={2.5} fill={EDGE} />
      <rect x={184} y={38} width={48} height={10} rx={3} fill={GO} />
      <rect x={184} y={54} width={48} height={22} rx={4} fill={JO} />
      <rect x={184} y={82} width={48} height={22} rx={4} fill={EDGE} />
      <rect x={190} y={112} width={36} height={14} rx={7} fill={GOLD} />
      <circle cx={208} cy={119} r={15} fill="none" stroke={WHITE} strokeOpacity={0.5} strokeWidth={2} />
      <rect x={250} y={42} width={54} height={28} rx={8} fill={WHITE} fillOpacity={0.92} />
      <circle cx={262} cy={56} r={5} fill={GOLD} />
      <Lines x={272} y={49} widths={[26, 18]} colors={[DARK, EDGE]} />
      <Spark x={156} y={44} size={7} color={JO} />
    </g>
  ),
  testing: (
    <g>
      <rect x={150} y={30} width={86} height={102} rx={8} fill={PANEL} stroke={EDGE} strokeWidth={2} />
      <rect x={176} y={24} width={34} height={12} rx={4} fill={SOFT} />
      {[52, 78, 104].map((y, i) => (
        <g key={y}>
          {i < 2 ? (
            <path d={`M160 ${y} l5 5 l9 -10`} fill="none" stroke={GO} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
          ) : (
            <path d={`M161 ${y - 5} l10 10 M171 ${y - 5} l-10 10`} stroke={GOLD} strokeWidth={3.5} strokeLinecap="round" />
          )}
          <rect x={182} y={y - 3} width={44} height={6} rx={3} fill={i < 2 ? WHITE : GOLD} fillOpacity={i < 2 ? 0.8 : 1} />
        </g>
      ))}
      <path d="M256 76 h-10 M256 88 h-12 M256 100 h-10 M288 76 h10 M288 88 h12 M288 100 h10 M267 53 l-5 -8 M277 53 l5 -8" stroke={SOFT} strokeWidth={3} strokeLinecap="round" />
      <ellipse cx={272} cy={86} rx={16} ry={21} fill={JO} />
      <circle cx={272} cy={60} r={9} fill={JO} />
      <line x1={272} y1={68} x2={272} y2={106} stroke={DARK} strokeWidth={2.5} />
    </g>
  ),
  design: (
    <g>
      <rect x={146} y={28} width={96} height={96} rx={8} fill={PANEL} stroke={EDGE} strokeWidth={2} strokeDasharray="6 5" />
      <line x1={160} y1={108} x2={176} y2={48} stroke={SOFT} strokeWidth={2} />
      <line x1={230} y1={92} x2={214} y2={48} stroke={SOFT} strokeWidth={2} />
      <path d="M160 108 C176 48 214 48 230 92" fill="none" stroke={GO} strokeWidth={5} strokeLinecap="round" />
      <rect x={171} y={43} width={10} height={10} rx={2} fill={WHITE} />
      <rect x={209} y={43} width={10} height={10} rx={2} fill={WHITE} />
      <circle cx={160} cy={108} r={5} fill={GOLD} />
      <circle cx={230} cy={92} r={5} fill={GOLD} />
      {[GO, JO, GOLD].map((c, i) => (
        <circle key={c} cx={272} cy={44 + i * 30} r={11} fill={c} />
      ))}
    </g>
  ),
  dataeng: (
    <g>
      <path d="M148 56 V88 a16 6 0 0 0 32 0 V56" fill={JO} />
      <ellipse cx={164} cy={56} rx={16} ry={6} fill={JO} stroke={DARK} strokeWidth={2} />
      <path d="M186 72 H204 M198 66 l6 6 l-6 6" fill="none" stroke={SOFT} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <rect key={a} x={221} y={52} width={6} height={8} rx={1.5} fill={GOLD} transform={`rotate(${a} 224 72)`} />
      ))}
      <circle cx={224} cy={72} r={14} fill={GOLD} />
      <circle cx={224} cy={72} r={5} fill={DARK} />
      <path d="M244 72 H258 M252 66 l6 6 l-6 6" fill="none" stroke={SOFT} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={266 + i * 11} y={52} width={8} height={40} rx={2} fill={i === 1 ? GO : PANEL} stroke={EDGE} strokeWidth={1.5} />
      ))}
      {[160, 182, 204, 226, 248, 270].map((x, i) => (
        <circle key={x} cx={x} cy={116} r={4} fill={i % 2 ? GO : JO} />
      ))}
    </g>
  ),
  linux: (
    <g>
      <Window x={140} y={26} w={124} h={96}>
        <path d="M152 50 l8 6 l-8 6" fill="none" stroke={GO} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
        <rect x={166} y={60} width={14} height={4} rx={2} fill={GO} />
        <rect x={184} y={50} width={8} height={13} fill={GOLD} />
        <Lines x={152} y={74} widths={[84, 60, 92]} colors={[SOFT, WHITE, SOFT]} />
      </Window>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={272} y={40 + i * 26} width={30} height={20} rx={4} fill={PANEL} stroke={EDGE} strokeWidth={2} />
          <circle cx={280} cy={50 + i * 26} r={3} fill={i === 1 ? GOLD : GO} />
          <rect x={286} y={48 + i * 26} width={10} height={4} rx={2} fill={SOFT} />
        </g>
      ))}
    </g>
  ),
  embedded: (
    <g>
      {[0, 1, 2, 3].map((i) => (
        <g key={i} fill={SOFT}>
          <rect x={178 + i * 14} y={34} width={6} height={10} rx={2} />
          <rect x={178 + i * 14} y={108} width={6} height={10} rx={2} />
          <rect x={160} y={52 + i * 14} width={10} height={6} rx={2} />
          <rect x={234} y={52 + i * 14} width={10} height={6} rx={2} />
        </g>
      ))}
      <rect x={170} y={44} width={64} height={64} rx={8} fill={PANEL} stroke={GO} strokeWidth={3} />
      <rect x={186} y={60} width={32} height={32} rx={4} fill={GO} fillOpacity={0.25} stroke={GO} strokeWidth={2} />
      <circle cx={179} cy={53} r={3} fill={GOLD} />
      <path d="M250 80 h8 v-16 h12 v16 h12 v-16 h10" fill="none" stroke={JO} strokeWidth={3.5} strokeLinejoin="round" strokeLinecap="round" />
      <path d="M268 40 a14 14 0 0 1 20 0 M272 46 a8 8 0 0 1 12 0" fill="none" stroke={GOLD} strokeWidth={3.5} strokeLinecap="round" />
      <circle cx={278} cy={52} r={3} fill={GOLD} />
    </g>
  ),
};

/**
 * A small cartoon for each learning path (ADR-030): a learner on a dark stage
 * with the path's tools around them — a branch graph for Git, a code window
 * for Python, a shield for security. Decorative: the path's title sits next to it.
 */
export function PathArt({ art, seed, height = 120 }: PathArtProps) {
  const scene = SCENES[art] ?? SCENES.career;
  return (
    <Box
      component="svg"
      viewBox="0 0 320 150"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden
      focusable="false"
      sx={{ display: "block", width: "100%", height, borderRadius: 2, bgcolor: DARK }}
    >
      <rect width={320} height={150} fill={DARK} />
      <circle cx={70} cy={40} r={70} fill={brand.deep700} />
      <line x1={12} y1={140} x2={308} y2={140} stroke={GO} strokeOpacity={0.35} strokeWidth={2} strokeDasharray="6 7" strokeLinecap="round" />
      {/* the learner */}
      <path d="M28 150 C28 118 44 104 66 104 C88 104 104 118 104 150 Z" fill={EDGE} />
      <SvgAvatar seed={`path-${seed}`} cx={66} cy={76} r={30} ring={GO} ringWidth={3} />
      {scene}
    </Box>
  );
}
