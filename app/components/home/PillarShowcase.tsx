"use client";
import ThemedImage from "@/app/components/system/ThemedImage";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/motion/reduced-motion";
import { playTone } from "@/lib/sound";
import { useFundoraStore } from "@/lib/store/fundora-store";

export type Pillar = {
  id: string;
  num: string;
  title: string;
  description: string;
  icon: string;
  image: string;
  imageAlt: string;
  cta: string;
  /** In-page chapter the CTA scrolls to. */
  target: string;
  services: { label: string; note: string }[];
};
export type PillarCopy = { tablist: string; pillarOf: string; prev: string; next: string; nextNamed: string };

/** Chapter 4 "framework console": three pillar tabs and one showcase panel. Auto-advances
 *  every 6s while in view; pauses on hover, focus inside and a hidden tab; the first click
 *  on anything hands control to the visitor for good. */
export default function PillarShowcase({ pillars, copy }: { pillars: Pillar[]; copy: PillarCopy }) {
  const uid = useId();
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const [taken, setTaken] = useState(false);
  const [openRow, setOpenRow] = useState(-1);
  const [changes, setChanges] = useState(0);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [inView, setInView] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const n = pillars.length;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    const vis = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", vis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);

  const go = useCallback(
    (i: number, byVisitor: boolean) => {
      setActive(((i % n) + n) % n);
      setOpenRow(-1);
      setChanges((c) => c + 1);
      if (byVisitor) {
        setTaken(true);
        playTone("tap", useFundoraStore.getState().sound);
      }
    },
    [n],
  );

  // Keep the active card visible in the mobile snap row.
  useEffect(() => {
    const list = row.current;
    const el = list?.querySelector<HTMLElement>(`[data-pillar="${active}"]`);
    if (!list || !el || list.scrollWidth <= list.clientWidth + 4) return;
    list.scrollTo({ left: el.offsetLeft - (list.clientWidth - el.offsetWidth) / 2, behavior: reduced ? "auto" : "smooth" });
  }, [active, reduced]);

  const auto = !reduced && !taken;
  const paused = hover || focus || hidden || !inView;
  const p = pillars[active];
  const next = pillars[(active + 1) % n];
  const tabId = (i: number) => `${uid}-tab-${i}`;

  const onKey = (e: React.KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    const to = e.key === "Home" ? 0 : e.key === "End" ? n - 1 : d ? active + d : null;
    if (to === null) return;
    e.preventDefault();
    go(to, true);
    requestAnimationFrame(() => document.getElementById(tabId(((to % n) + n) % n))?.focus());
  };

  return (
    <div
      ref={root}
      data-pillars
      data-auto={auto ? "on" : "off"}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocus={() => setFocus(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setFocus(false)}
    >
      <div ref={row} role="tablist" aria-label={copy.tablist} onKeyDown={onKey} className="hm-snap relative -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pt-2 pb-3 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0">
        {pillars.map((t, i) => {
          const on = i === active;
          return (
            <button
              key={t.id}
              id={tabId(i)}
              data-pillar={i}
              role="tab"
              type="button"
              aria-selected={on}
              aria-controls={`${uid}-panel`}
              tabIndex={on ? 0 : -1}
              onClick={() => go(i, true)}
              className="glass relative w-[78%] shrink-0 snap-center overflow-hidden rounded-3xl px-6 pt-[22px] pb-7 text-left text-[var(--ink)] transition-[transform,border-color,background-color,box-shadow] duration-[450ms] [transition-timing-function:var(--pop)] active:scale-[.98] sm:w-auto"
              style={{ borderColor: on ? "var(--hm-sel-line)" : undefined, backgroundColor: on ? "var(--hm-sel-bg)" : undefined, transform: on ? "translateY(-6px)" : undefined, boxShadow: on ? "0 26px 50px -24px rgba(227,194,94,.55)" : undefined }}
            >
              <span className="flex items-center gap-3">
                <span aria-hidden className="grid h-11 w-11 place-items-center rounded-[14px] text-[#0A0A0A]" style={{ background: on ? "linear-gradient(180deg,#FFF1B8,#E3C25E)" : "rgba(227,194,94,.55)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.6)" }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={t.icon} /></svg>
                </span>
                <span>
                  <span className="block text-xs font-extrabold tracking-[.14em] text-[var(--gold-text)]">{t.num}</span>
                  <span className="font-satoshi block text-2xl font-extrabold">{t.title}</span>
                </span>
              </span>
              <span className="mt-3 block text-sm leading-relaxed text-[rgba(var(--fg-rgb),.78)]">{t.description}</span>
              <span aria-hidden className="absolute right-6 bottom-3 left-6 h-[3px] overflow-hidden rounded-[3px] bg-[rgba(var(--fg-rgb),.1)]">
                {on && (auto ? (
                  <span key={changes} data-paused={paused} onAnimationEnd={() => go(active + 1, false)} className="hm-bar block h-full w-full" style={{ background: "linear-gradient(90deg,#FEEF9C,#E3C25E)" }} />
                ) : (
                  !reduced && <span className="block h-full w-full" style={{ background: "linear-gradient(90deg,#FEEF9C,#E3C25E)" }} />
                ))}
              </span>
            </button>
          );
        })}
      </div>

      <div id={`${uid}-panel`} role="tabpanel" aria-labelledby={tabId(active)} className="glass mt-5 flex flex-wrap overflow-hidden rounded-[32px] border-[var(--hm-sel-line)]">
        <div className="relative aspect-[4/3] min-w-0 flex-[1_1_460px] overflow-hidden bg-[var(--stage-bg)] lg:aspect-auto lg:min-h-[520px]">
          {pillars.map((t, i) => (
            <ThemedImage key={t.id} src={t.image} alt={i === active ? t.imageAlt : ""} aria-hidden={i !== active} fill sizes="(min-width:1024px) 600px, 100vw" className="hm-stage-img object-cover" style={{ opacity: i === active ? 1 : 0, transform: i === active ? "scale(1)" : "scale(1.08)" }} />
          ))}
          <div aria-hidden className="absolute inset-0" style={{ background: "var(--stage-fade)" }} />
          <span key={`n${changes}`} aria-hidden className="font-satoshi hm-slide-in absolute top-4 left-6 text-[80px] leading-none font-extrabold text-transparent sm:text-[120px]" style={{ WebkitTextStroke: "1.5px var(--stage-num)" }}>{p.num}</span>
          <div className="absolute right-5 bottom-5 left-5 flex items-center justify-between gap-3">
            <span className="rounded-full border border-[var(--stage-chip-line)] bg-[var(--stage-chip-bg)] px-3.5 py-2 text-[13px] font-bold text-[var(--stage-chip-ink)] backdrop-blur-md">{copy.pillarOf.replace("{n}", String(active + 1))}</span>
            <span className="flex gap-2">
              <button type="button" aria-label={copy.prev} onClick={() => go(active - 1, true)} className="h-11 w-11 rounded-full border border-[var(--stage-chip-line)] bg-[var(--stage-chip-bg)] text-lg text-[var(--stage-chip-ink)] backdrop-blur-md active:scale-95">←</button>
              <button type="button" aria-label={copy.next} onClick={() => go(active + 1, true)} className="h-11 w-11 rounded-full bg-[#FEEF9C] text-lg text-[#0A0A0A] active:scale-95">→</button>
            </span>
          </div>
        </div>
        <div key={`t${changes}`} aria-live="polite" className="hm-slide-in flex min-w-0 flex-[1_1_420px] flex-col p-6 sm:p-10 lg:p-11">
          <h3 className="font-satoshi text-[34px] font-extrabold tracking-[-.02em] sm:text-[44px]">{p.title}</h3>
          <p className="mt-3 text-lg leading-relaxed text-[rgba(var(--fg-rgb),.82)]">{p.description}</p>
          <ul className="mt-6 flex flex-col gap-2.5">
            {p.services.map((s, j) => {
              const open = openRow === j;
              return (
                <li key={s.label}>
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => {
                      setOpenRow(open ? -1 : j);
                      setTaken(true);
                    }}
                    className="w-full rounded-2xl border px-4 py-3.5 text-left text-[var(--ink)] transition-[border-color,background-color] duration-300"
                    style={{ borderColor: open ? "var(--hm-sel-line)" : "var(--glass-border)", background: open ? "var(--hm-sel-bg)" : "rgba(var(--fg-rgb),.03)" }}
                  >
                    <span className="flex items-center gap-3 text-base font-bold">
                      <span aria-hidden className="grid h-6 w-6 flex-none place-items-center rounded-full bg-[#FEEF9C] text-xs font-extrabold text-[#0A0A0A]">✓</span>
                      <span className="flex-1">{s.label}</span>
                      <span aria-hidden className="text-xl text-[var(--gold-text)] transition-transform duration-[350ms] [transition-timing-function:var(--pop)]" style={{ transform: open ? "rotate(45deg)" : undefined }}>+</span>
                    </span>
                    {open && <span className="fx-pop mt-2 ml-9 block text-sm font-normal leading-relaxed text-[rgba(var(--fg-rgb),.8)]">{s.note}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="mt-auto flex flex-wrap items-center gap-3 pt-7">
            <a
              href={`#${p.target}`}
              onClick={(e) => {
                e.preventDefault();
                setTaken(true);
                document.getElementById(p.target)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
              }}
              className="btn-gold min-h-12"
            >
              {p.cta} <span aria-hidden>→</span>
            </a>
            <button type="button" onClick={() => go(active + 1, true)} className="glass min-h-12 rounded-full px-5 font-semibold text-[var(--ink)] active:scale-95">
              {copy.nextNamed.replace("{name}", next.title)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
