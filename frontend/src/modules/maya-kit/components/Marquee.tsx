interface MarqueeProps {
  items: string[];
  className?: string;
  reverse?: boolean;
}

/**
 * Infinite horizontal scroll strip. Pure CSS animation — no JS, no layout
 * thrash. Duplicates the children once so the loop is seamless.
 */
export function Marquee({ items, className = "", reverse = false }: MarqueeProps) {
  return (
    <div className={`overflow-hidden ${className}`}>
      <div
        className={`flex w-max gap-12 whitespace-nowrap ${
          reverse ? "animate-marquee-reverse" : "animate-marquee"
        }`}
      >
        {[...items, ...items].map((item, i) => (
          <span
            key={`${item}-${i}`}
            className="flex items-center gap-12 text-base font-medium uppercase tracking-[0.18em] text-slate-400"
          >
            {item}
            <span className="h-1 w-1 rounded-full bg-bridgeblue" aria-hidden />
          </span>
        ))}
      </div>
    </div>
  );
}
