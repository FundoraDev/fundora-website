"use client";
import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/lib/motion/reduced-motion";

// Deterministic so server and client render the same particles.
const DUST = Array.from({ length: 20 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  size: 2 + (i % 3),
  dur: 18 + ((i * 7) % 16),
  delay: -((i * 5) % 20),
}));

const GRAIN = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" stitchTiles="stitch"/></filter><rect width="160" height="160" filter="url(#n)"/></svg>',
)}")`;

/** Fixed ambient backdrop: three drifting gold orbs, a grain, rising gold dust.
 *  Paused while the tab is hidden; off with reduced motion. `dim` for reading pages. */
export default function AmbientLayer({ dim = false }: { dim?: boolean }) {
  const reduced = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const sync = () => el.classList.toggle("fx-paused", document.hidden);
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);
  return (
    <div ref={root} aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" style={{ background: "var(--bg)", opacity: dim ? 0.3 : 1 }}>
      {[
        ["-10vmax", "-8vmax", "46vmax", "#e3c25e"],
        ["60vw", "40vh", "38vmax", "#c3a346"],
        ["20vw", "75vh", "34vmax", "#9c7418"],
      ].map(([l, t, s, c], i) => (
        <span
          key={i}
          // A radial gradient, not a blurred disc: a 90px blur on three viewport-sized
          // layers dominated main-thread rendering time (a 5s long task under throttling).
          className="absolute rounded-full will-change-transform"
          style={{ left: l, top: t, width: s, height: s, background: `radial-gradient(circle, ${c} 0%, transparent 68%)`, opacity: "var(--orb-opacity)", animation: reduced ? "none" : `orbDrift ${38 + i * 6}s ease-in-out infinite alternate` }}
        />
      ))}
      {/* SVG feTurbulence grain at 6%, as a small tile that is rasterised once instead of
          a full-viewport live filter that is re-run on every repaint. */}
      <div className="absolute inset-0 opacity-[0.06]" style={{ backgroundImage: GRAIN, backgroundSize: "160px 160px" }} />
      {!reduced &&
        DUST.map((d, i) => (
          <i key={i} className="absolute bottom-[-10px] rounded-full bg-[var(--gold-1)]" style={{ left: `${d.left}%`, width: d.size, height: d.size, animation: `dustRise ${d.dur}s linear ${d.delay}s infinite` }} />
        ))}
    </div>
  );
}
