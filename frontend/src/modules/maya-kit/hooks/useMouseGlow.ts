import { useEffect, useRef } from "react";

/**
 * Tracks the cursor inside the returned ref and writes its position to two CSS
 * custom properties (--glow-x, --glow-y) on the element. Pure CSS can then
 * render the glow without React re-renders. Disabled on touch / reduced-motion.
 */
export function useMouseGlow<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(hover: none)").matches) return;

    const onMove = (e: MouseEvent) => {
      const rect = node.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      node.style.setProperty("--glow-x", `${x}%`);
      node.style.setProperty("--glow-y", `${y}%`);
    };

    const onLeave = () => {
      node.style.setProperty("--glow-x", "50%");
      node.style.setProperty("--glow-y", "30%");
    };

    onLeave();
    node.addEventListener("mousemove", onMove);
    node.addEventListener("mouseleave", onLeave);
    return () => {
      node.removeEventListener("mousemove", onMove);
      node.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return ref;
}
