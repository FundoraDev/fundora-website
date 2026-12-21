"use client";
import { useEffect, useLayoutEffect, useRef } from "react";
import { gsap, loadPlugin } from "@/lib/motion/gsap";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";

type Tab = { id: string; label: string };

/** ARIA tabs with a sliding gold indicator (moved with Flip when allowed).
 *  Controlled; arrow keys move between tabs (roving tabindex). */
export default function Tabs({ tabs, value, onChange, label }: { tabs: Tab[]; value: string; onChange: (id: string) => void; label: string }) {
  const list = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const first = useRef(true);

  const place = () => {
    const el = list.current?.querySelector<HTMLElement>(`[data-tab="${CSS.escape(value)}"]`);
    if (!el || !bar.current) return;
    const props = { x: el.offsetLeft, width: el.offsetWidth };
    if (first.current || prefersReducedMotion()) gsap.set(bar.current, props);
    else gsap.to(bar.current, { ...props, duration: 0.45, ease: "power3.out" });
    first.current = false;
  };
  useLayoutEffect(place);
  useEffect(() => {
    void loadPlugin("flip"); // warm for pages that also Flip their lists
    const ro = new ResizeObserver(place);
    if (list.current) ro.observe(list.current);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onKey = (e: React.KeyboardEvent) => {
    const i = tabs.findIndex((t) => t.id === value);
    const next = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const t = tabs[(next + tabs.length) % tabs.length];
    onChange(t.id);
    list.current?.querySelector<HTMLElement>(`[data-tab="${CSS.escape(t.id)}"]`)?.focus();
  };

  return (
    <div ref={list} role="tablist" aria-label={label} onKeyDown={onKey} className="relative flex flex-wrap gap-1">
      <span ref={bar} aria-hidden className="absolute bottom-0 left-0 h-[3px] rounded-full bg-[var(--gold-1)]" />
      {tabs.map((t) => (
        <button
          key={t.id}
          data-tab={t.id}
          role="tab"
          type="button"
          aria-selected={t.id === value}
          tabIndex={t.id === value ? 0 : -1}
          onClick={() => onChange(t.id)}
          className={`min-h-11 px-4 pb-2 text-sm font-semibold transition-colors ${t.id === value ? "text-[var(--gold-text)]" : "text-[rgba(var(--fg-rgb),.7)] hover:text-[var(--ink)]"}`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
