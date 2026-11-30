import { useEffect, useRef, useState } from "react";
import { ArrowRight, Eraser, PenLine, RotateCcw } from "lucide-react";
import { Link } from "react-router-dom";

import { PersonAvatar } from "@bridgelyn/maya-kit";

type Tool = { key: string; label: string; colour: string | null };

const tools: Tool[] = [
  { key: "ink", label: "Ink", colour: "#0A1F17" },
  { key: "green", label: "Green", colour: "#0B7A4B" },
  { key: "jo", label: "Amethyst", colour: "#6A45F5" },
  { key: "gold", label: "Gold", colour: "#875A00" },
  { key: "eraser", label: "Eraser", colour: null },
];

/** jsdom and very old browsers have no 2D context; drawing is then a no-op. */
function context(canvas: HTMLCanvasElement): CanvasRenderingContext2D | null {
  try {
    return canvas.getContext("2d");
  } catch {
    return null;
  }
}

/** A small drawing surface: pointer, touch and stylus. Purely for fun — nothing is saved. */
function SignaturePad({ tool, resetKey, onInk }: { tool: Tool; resetKey: number; onInk: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const last = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = context(canvas);
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  }, [resetKey]);

  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const draw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!last.current) return;
    const ctx = context(e.currentTarget);
    const p = point(e);
    if (ctx) {
      ctx.globalCompositeOperation = tool.colour ? "source-over" : "destination-out";
      ctx.strokeStyle = tool.colour ?? "#000";
      ctx.lineWidth = tool.colour ? 3.2 : 22;
      ctx.beginPath();
      ctx.moveTo(last.current.x, last.current.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      if (tool.colour) onInk();
    }
    last.current = p;
  };

  return (
    <canvas
      key={resetKey}
      ref={ref}
      aria-label="Signature pad: draw your signature with a mouse, finger or stylus"
      className="block h-28 w-full cursor-crosshair touch-none rounded-xl bg-white sm:h-32"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        last.current = point(e);
      }}
      onPointerMove={draw}
      onPointerUp={() => {
        last.current = null;
      }}
      onPointerCancel={() => {
        last.current = null;
      }}
    />
  );
}

/** "Sign your passport" — a playful, hands-on moment (inspired by draw-on-the-page sites, made ours). */
export function SignYourPassport() {
  const [tool, setTool] = useState<Tool>(tools[0]);
  const [resetKey, setResetKey] = useState(0);
  const [signed, setSigned] = useState(false);

  return (
    <section className="bg-bridgecanvas px-5 py-24 text-bridgeink sm:px-6 sm:py-32">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2 lg:items-center">
        <div>
          <h2 className="font-shout text-4xl font-extrabold uppercase leading-[0.95] tracking-[-0.03em] sm:text-6xl">
            Sign your <span className="mark-proof">passport.</span>
          </h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-bridgemuted">
            Every Bridgelyn student carries a Talent Passport: verified skills, mentor endorsements and scores, stamped
            as you earn them. Go on — sign yours.
          </p>
          <div role="toolbar" aria-label="Signature tools" className="mt-8 flex flex-wrap gap-2">
            {tools.map((t) => (
              <button
                key={t.key}
                type="button"
                aria-pressed={tool.key === t.key}
                onClick={() => setTool(t)}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border-[1.5px] px-4 text-sm font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bridgejo ${
                  tool.key === t.key ? "border-bridgeink bg-bridgeink text-white" : "border-bridgecanvas-300 bg-white text-bridgeink hover:border-bridgeink"
                }`}
              >
                {t.colour ? (
                  <span className="h-3.5 w-3.5 rounded-full ring-2 ring-white/70" style={{ backgroundColor: t.colour }} aria-hidden />
                ) : (
                  <Eraser className="h-4 w-4" aria-hidden />
                )}
                {t.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setResetKey((k) => k + 1);
                setSigned(false);
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border-[1.5px] border-bridgecanvas-300 bg-white px-4 text-sm font-bold text-bridgeink transition hover:border-bridgeink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bridgejo"
            >
              <RotateCcw className="h-4 w-4" aria-hidden />
              Reset
            </button>
          </div>
          <p className="mt-6 min-h-[28px] text-base font-semibold" aria-live="polite">
            {signed ? (
              <Link to="/register/student" className="inline-flex items-center gap-2 text-bridgeaction underline-offset-4 hover:underline">
                Looks official. Now make it real
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            ) : (
              <span className="inline-flex items-center gap-2 text-bridgemuted">
                <PenLine className="h-4 w-4" aria-hidden />
                Draw in the white strip on the passport.
              </span>
            )}
          </p>
        </div>

        <div className="grain relative overflow-hidden rounded-[22px] bg-bridgedeep p-6 text-white shadow-[0_30px_60px_-30px_rgba(10,31,23,0.55)] sm:p-8">
          <div className="flex items-center">
            <span className="text-xs font-bold tracking-[0.14em] text-bridgemuted-300">TALENT PASSPORT</span>
            <span className="ml-auto font-wordmark text-base font-extrabold tracking-[-0.02em]">
              Bridge<span className="text-bridgeaction-300">lyn</span>
            </span>
          </div>
          <div className="mt-6 flex gap-5">
            <PersonAvatar seed="you-are-here" size={96} bg="#FFC531" shape="rounded" />
            <dl className="grid flex-1 grid-cols-2 gap-x-4 gap-y-3">
              <div>
                <dt className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#8FA39A]">Name</dt>
                <dd className="mt-0.5 font-semibold">You</dd>
              </div>
              <div>
                <dt className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#8FA39A]">Level</dt>
                <dd className="mt-0.5 font-semibold">1</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#8FA39A]">Track</dt>
                <dd className="mt-0.5 font-semibold">Whatever you're building next</dd>
              </div>
            </dl>
          </div>
          <div className="mt-6">
            <p className="mb-2 text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#8FA39A]">Signature</p>
            <SignaturePad tool={tool} resetKey={resetKey} onInk={() => setSigned(true)} />
          </div>
          <div className="mt-5 flex flex-wrap gap-2" aria-hidden>
            <span className="-rotate-2 rounded-lg border-[1.5px] border-bridgeproof bg-bridgeproof px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.06em] text-bridgeink">
              Stamp 1: verified
            </span>
            <span className="rotate-1 rounded-lg border-[1.5px] border-dashed border-white/40 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.06em] text-white/70">
              Stamp 2: yours to earn
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
