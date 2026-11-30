import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * React Router does not scroll to a `#hash` target on navigation. This helper
 * watches the location and scrolls the matching element into view — so
 * cross-page deep links (e.g. /product#jo from the homepage Bento) and
 * same-page anchors both land on the right section. When there is no hash it
 * resets to the top on a path change.
 *
 * The rAF + short timeout gives lazily-rendered / animated sections a tick to
 * mount before we measure their position.
 */
export function ScrollToHash() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0 });
      return;
    }

    const id = hash.slice(1);
    let raf = 0;
    const timer = window.setTimeout(() => {
      raf = window.requestAnimationFrame(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      });
    }, 60);

    return () => {
      window.clearTimeout(timer);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [pathname, hash]);

  return null;
}
