"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useFundoraStore } from "@/lib/store/fundora-store";
import { playTone } from "@/lib/sound";
import { useReducedMotion } from "@/lib/motion/reduced-motion";

const NAV_H = 68;
const SEG = 260; // px of wire per swag
const SAG = 14;

/** Gold bulbs hanging from a wire under the nav, full width. They fade in one by
 *  one when switched on, light up as you scroll the page, and swing + chime when
 *  tapped. Decorative: the on/off switch is the control, so bulbs are aria-hidden. */
export default function LightString() {
  const on = useFundoraStore((s) => s.lights);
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
          <i className="absolute top-2 left-0 block h-4 w-4 rounded-full border border-[#c3a346] bg-[radial-gradient(circle_at_35%_30%,#fff6cf,#e3c25e_70%)] opacity-60 transition-[opacity,box-shadow] duration-500" style={{ borderRadius: "50% 50% 55% 55%" }} />
        </span>
      ))}
    </div>
  );
}
