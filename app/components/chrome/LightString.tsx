"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useFundoraStore } from "@/lib/store/fundora-store";
import { SEASON_SHAPE, type FestiveSeason } from "@/lib/festive";
import { playTone } from "@/lib/sound";
import { useReducedMotion } from "@/lib/motion/reduced-motion";

const NAV_H = 68;
const SEG = 260; // px of wire per swag
const SAG = 14;

/** Gold lights hanging from a wire under the nav, full width, shown only while the admin has a
 *  festive season switched on (there is no visitor-side toggle). They fade in one by one,
 *  light up as you scroll the page, and swing + chime when tapped. The shape follows the
 *  season (bulbs, stars, sparkles). Decorative, so aria-hidden. */
export default function LightString({ season }: { season: FestiveSeason | null }) {
  const on = season !== null;
  const shape = season ? SEASON_SHAPE[season] : "bulb";
  const sound = useFundoraStore((s) => s.sound);
  const reduced = useReducedMotion();
  const [width, setWidth] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const swung = useRef<Set<number>>(new Set());

  useEffect(() => {
    const set = () => setWidth(window.innerWidth);
    set();
    addEventListener("resize", set);
    return () => removeEventListener("resize", set);
  }, []);

  const { path, bulbs } = useMemo(() => {
    const segs = Math.max(1, Math.round(width / SEG));
    const w = width / segs;
    let d = `M0 0`;
    const b: { x: number; y: number }[] = [];
    for (let i = 0; i < segs; i++) {
      d += ` Q${i * w + w / 2} ${SAG * 2} ${(i + 1) * w} 0`;
      for (const f of [0.17, 0.5, 0.83]) {
        // y on a quadratic bezier from (0,0) via control (w/2, 2*SAG) to (w,0)
        b.push({ x: i * w + f * w, y: 2 * f * (1 - f) * SAG * 2 });
      }
    }
    return { path: d, bulbs: b };
  }, [width]);

  // Progressive lighting: bulbs up to the scroll progress are lit.
  useEffect(() => {
    if (!on || !root.current) return;
    const el = root.current;
    let raf = 0;
    const paint = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? Math.min(1, scrollY / max) : 1;
      const n = el.querySelectorAll<HTMLElement>("[data-bulb]");
      n.forEach((b, i) => b.toggleAttribute("data-lit", i / n.length <= p + 0.12));
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(paint);
    };
    paint();
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", onScroll);
    };
  }, [on, bulbs.length]);

  if (!on || !width) return null;
  const tap = (e: React.PointerEvent<HTMLSpanElement>, i: number) => {
    playTone("chime", sound);
    if (reduced) return;
    const el = e.currentTarget;
    el.classList.remove("fx-swing");
    void el.offsetWidth;
    el.classList.add("fx-swing");
    swung.current.add(i);
  };

  return (
    <div ref={root} aria-hidden className="fx-lights pointer-events-none fixed right-0 left-0 z-[90]" style={{ top: NAV_H, height: 56 }}>
      <svg width={width} height={SAG * 2 + 4} className="absolute top-0 left-0 overflow-visible">
        <path d={path} fill="none" stroke="#9c7418" strokeWidth="1.5" />
      </svg>
      {bulbs.map((b, i) => (
        <span
          key={i}
          data-bulb
          onPointerDown={(e) => tap(e, i)}
          className={`${reduced ? "" : "fx-bulb-in"} pointer-events-auto absolute block h-7 w-4 cursor-pointer [transform-origin:50%_0] [&[data-lit]>i:last-child]:opacity-100 [&[data-lit]>i:last-child]:[box-shadow:0_0_14px_5px_rgba(254,239,156,.55)]`}
          style={{ left: b.x - 8, top: b.y, animationDelay: reduced ? undefined : `${i * 45}ms` }}
        >
          <i className="absolute top-0 left-1/2 block h-2 w-0.5 -translate-x-1/2 bg-[#9c7418]" />
          {shape === "bulb" ? (
            <i className="absolute top-2 left-0 block h-4 w-4 rounded-full border border-[#c3a346] bg-[radial-gradient(circle_at_35%_30%,#fff6cf,#e3c25e_70%)] opacity-60 transition-[opacity,box-shadow] duration-500" style={{ borderRadius: "50% 50% 55% 55%" }} />
          ) : (
            <svg aria-hidden viewBox="0 0 24 24" className="absolute top-1.5 left-[-4px] block h-6 w-6 opacity-60 transition-[opacity,filter] duration-500 [[data-lit]>&]:opacity-100 [[data-lit]>&]:[filter:drop-shadow(0_0_6px_rgba(254,239,156,.85))]">
              <defs>
                <radialGradient id={`lg-${shape}`} cx="35%" cy="30%" r="80%"><stop offset="0" stopColor="#fff6cf" /><stop offset=".6" stopColor="#e3c25e" /><stop offset="1" stopColor="#9c7418" /></radialGradient>
              </defs>
              {shape === "star" ? (
                // a crescent with a small star: Ramadan, Eid, Mawlid
                <path fill={`url(#lg-${shape})`} stroke="#9c7418" strokeWidth=".6" d="M15.5 3.2a8.8 8.8 0 1 0 5.3 15.5A7.2 7.2 0 0 1 15.5 3.2zM19 6l.7 1.6 1.7.2-1.3 1.2.4 1.7L19 9.8l-1.5.9.4-1.7-1.3-1.2 1.7-.2z" />
              ) : (
                // a four-point sparkle: New Year and the national days
                <path fill={`url(#lg-${shape})`} stroke="#9c7418" strokeWidth=".6" d="M12 1.5c.8 5.2 2.3 8 8.5 10.5-6.2 2.5-7.7 5.3-8.5 10.5-.8-5.2-2.3-8-8.5-10.5C9.7 9.5 11.2 6.7 12 1.5z" />
              )}
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
