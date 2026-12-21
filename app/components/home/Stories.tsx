"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useFundoraStore } from "@/lib/store/fundora-store";
import { playTone } from "@/lib/sound";
import { useInView } from "@/lib/motion/use-in-view";
import CoinMedallion from "../system/CoinMedallion";
import CountUp, { formatNaira } from "../system/CountUp";
import DemoBadge from "../system/DemoBadge";

/* ---------- Chapter 8: Calm Strategy Beats Loud Advice ---------- */
export function CalmChapter({ title, subtitle, principles, copy }: { title: { before: string; highlight: string }; subtitle: string; principles: string[]; copy: { noise: readonly string[]; noiseLabel: string; noiseGroup: string; hint: string; restored: string; clearAll: string; bringBack: string; focused: string; pending: string } }) {
  const [cleared, setCleared] = useState<boolean[]>(copy.noise.map(() => false));
  const count = cleared.filter(Boolean).length;
  const all = count === copy.noise.length;
  const sound = () => useFundoraStore.getState().sound;
  const clear = (i: number) => {
    if (cleared[i]) return;
    const next = cleared.map((c, j) => c || j === i);
    setCleared(next);
    playTone(next.every(Boolean) ? "chime" : "tap", sound());
  };
  const tilt = [-4, 3, -2, 4];
  return (
    <div className="fx-wrap relative">
      <span aria-hidden className="fx-coin-sway pointer-events-none absolute top-6 left-[calc(-1*((100vw-1200px)/2)-20px)] hidden min-[1400px]:block">
        <CoinMedallion size={96} />
      </span>
      <div className="flex flex-wrap items-start gap-12">
        <div className="min-w-0 flex-[1_1_440px]">
          <h2 className="font-satoshi text-[36px] leading-[1.05] font-extrabold tracking-[-.03em] text-balance sm:text-[56px]">
            {title.before} <span className="fx-gold-text">{title.highlight}</span>
          </h2>
          <p className="mt-4 text-lg text-[rgba(var(--fg-rgb),.85)]">{subtitle}</p>
          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <span role="status" className="text-sm text-[rgba(var(--fg-rgb),.8)]">{all ? copy.restored : copy.hint.replace("{n}", String(count))}</span>
            <button type="button" onClick={() => { const next = all ? copy.noise.map(() => false) : copy.noise.map(() => true); setCleared(next); playTone(all ? "tap" : "chime", sound()); }} className="min-h-11 rounded-full border border-[var(--glass-border)] bg-[rgba(254,239,156,.1)] px-4 font-bold text-[var(--gold-text)] active:scale-95">
              {all ? copy.bringBack : copy.clearAll}
            </button>
          </div>
        </div>
        <div className="min-w-0 flex-[1_1_480px]">
          <div role="group" aria-label={copy.noiseGroup} className="font-satoshi mb-5 flex min-h-[72px] flex-wrap items-center gap-x-5 gap-y-2 rounded-[22px] border border-dashed border-[var(--glass-border)] px-5 py-3 font-extrabold">
            {copy.noise.map((n, i) => (
              <button
                key={n}
                type="button"
                aria-label={copy.noiseLabel.replace("{item}", n)}
                aria-pressed={cleared[i]}
                tabIndex={cleared[i] ? -1 : 0}
                onClick={() => clear(i)}
                className="hm-noise rounded-lg px-2.5 py-1.5 text-[22px] text-[rgba(var(--fg-rgb),.7)] hover:text-[var(--gold-text)] sm:text-[26px]"
                style={cleared[i] ? { opacity: 0, filter: "blur(14px)", transform: "translateY(-10px) scale(1.2)", position: "absolute", pointerEvents: "none", visibility: "hidden" } : { transform: `rotate(${tilt[i % 4]}deg)` }}
              >
                {n}
              </button>
            ))}
            {all && <span className="fx-pop text-lg font-bold text-[var(--gold-text)]">{copy.restored}</span>}
          </div>
          <ul className="grid gap-3.5 sm:grid-cols-2">
            {principles.map((p, i) => {
              const on = count > i;
              return (
                <li key={p} className="glass flex items-center gap-3 rounded-[18px] px-[22px] py-5 transition-[transform,border-color] duration-500 [transition-timing-function:var(--pop)]" style={{ borderColor: on ? "var(--hm-sel-line)" : undefined, transform: on ? "scale(1.02)" : undefined }}>
                  <span aria-hidden className="grid h-6 w-6 flex-none place-items-center rounded-full text-xs font-extrabold" style={{ background: on ? "#FEEF9C" : "transparent", color: "#0A0A0A", border: on ? "none" : "1.5px solid rgba(var(--fg-rgb),.35)" }}>{on ? "✓" : ""}</span>
                  <span className="font-satoshi text-xl font-bold">{p}</span>
                  <span className="sr-only">{on ? copy.focused : copy.pending}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ---------- Chapter 9: Our Philosophy ---------- */
export function PhilosophyChapter({ eyebrow, title, image, caption, beliefs, copy }: { eyebrow: string; title: string; image: string; caption: string; beliefs: string[]; copy: { play: string; pause: string; replay: string; beliefsLabel: string } }) {
  const [beat, setBeat] = useState(0);
  const [playing, setPlaying] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  const stop = () => {
    clearInterval(timer.current);
    setPlaying(false);
  };
  useEffect(() => () => clearInterval(timer.current), []);
  const play = () => {
    if (playing) return stop();
    let b = beat >= beliefs.length - 1 ? 0 : beat;
    setBeat(b);
    setPlaying(true);
    timer.current = setInterval(() => {
      if (b >= beliefs.length - 1) {
        clearInterval(timer.current);
        setPlaying(false);
        playTone("chime", useFundoraStore.getState().sound);
        return;
      }
      b += 1;
      setBeat(b);
    }, 2200);
  };
  const filter = beat === 0 ? "grayscale(1) contrast(1.05) brightness(.85)" : beat === 1 ? "grayscale(.5)" : "none";
  return (
    <div className="fx-wrap">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold tracking-[.14em] text-[var(--gold-text)] uppercase">{eyebrow}</span>
          <h2 className="font-satoshi mt-1.5 text-[30px] leading-tight font-extrabold tracking-[-.03em] text-balance sm:text-[46px]">{title}</h2>
        </div>
        <button type="button" onClick={play} className="glass min-h-12 rounded-full px-5 font-bold text-[var(--ink)] active:scale-95">
          {playing ? copy.pause : beat === beliefs.length - 1 ? copy.replay : copy.play}
        </button>
      </div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-[30px] bg-[#0A0A0A] shadow-[0_40px_90px_-30px_rgba(0,0,0,.6)] sm:aspect-[16/7.5]">
        <Image src={image} alt="" fill sizes="(min-width:1200px) 1200px, 100vw" className="object-cover object-[60%_40%]" style={{ filter, transform: `scale(${(1.1 - beat * 0.05).toFixed(2)})`, transition: "filter 1.2s var(--ease), transform 1.6s var(--ease)" }} />
        <div aria-hidden className="absolute inset-0" style={{ background: "linear-gradient(90deg, rgba(7,6,10,.7), transparent 65%), linear-gradient(0deg, rgba(7,6,10,.6), transparent 50%)" }} />
        <p className="font-satoshi absolute bottom-5 left-6 max-w-[520px] text-xl leading-tight font-extrabold text-white sm:bottom-7 sm:left-8 sm:text-[30px]">{caption}</p>
      </div>
      <div role="group" aria-label={copy.beliefsLabel} className="mt-4 grid gap-3 md:grid-cols-3">
        {beliefs.map((b, i) => (
          <button key={b} type="button" aria-pressed={beat === i} onClick={() => { stop(); setBeat(i); playTone("tap", useFundoraStore.getState().sound); }} className="glass rounded-2xl px-4 py-3.5 text-left text-[15px] leading-snug text-[var(--ink)] transition-[border-color,background-color] duration-500 active:scale-[.98]" style={{ borderColor: beat === i ? "var(--hm-sel-line)" : undefined, background: beat === i ? "var(--hm-sel-bg)" : undefined }}>
            <i aria-hidden className="mb-2.5 block h-1 origin-left rounded bg-[var(--gold-1)] transition-transform duration-700" style={{ transform: `scaleX(${beat >= i ? 1 : 0.15})` }} />
            {b}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------- Chapter 10: Our Vision ---------- */
const CLUSTERS = [[170, 230], [300, 120], [430, 210], [110, 220], [495, 195], [240, 170], [370, 160]];
const LEAVES = Array.from({ length: 28 }, (_, i) => {
  const cl = CLUSTERS[i % 7];
  const a = i * 2.39;
  const rr = 18 + (i % 5) * 9;
  return { x: +(cl[0] + Math.cos(a) * rr).toFixed(0), y: +(cl[1] + Math.sin(a) * rr * 0.7).toFixed(0), r: 9 + (i % 4) * 3, gen: i % 3 };
});

export function VisionChapter({ eyebrow, title, lead, grow, copy, lang }: { eyebrow: string; title: string; lead: string; grow: string; lang: string; copy: { treeLabel: string; generations: readonly string[]; jarLabel: string; button: string; amount: number; badge: string } }) {
  const legacy = useFundoraStore((s) => s.legacy);
  const setLegacy = useFundoraStore((s) => s.setLegacy);
  const [drops, setDrops] = useState(0);
  const [wrap, inView] = useInView<HTMLDivElement>();
  const [played, setPlayed] = useState(false);
  if (inView && !played) setPlayed(true);
  const gen = Math.min(2, Math.floor(legacy / copy.amount));
  const fill = Math.min(1, 0.08 + (legacy / (copy.amount * 4)) * 0.92);
  return (
    <div className="fx-wrap">
      <span className="text-xs font-bold tracking-[.14em] text-[var(--gold-text)] uppercase">{eyebrow}</span>
      <h2 className="font-satoshi mt-2.5 max-w-[900px] text-[28px] leading-[1.1] font-extrabold tracking-[-.03em] text-balance sm:text-[44px]">{title}</h2>
      <p className="mt-4 max-w-[640px] text-lg text-[rgba(var(--fg-rgb),.85)]">{lead} {grow}</p>
      <div ref={wrap} className="mt-10 flex flex-wrap items-end gap-10">
        <div className="min-w-0 flex-[999_1_480px]">
          <svg viewBox="0 0 600 460" role="img" aria-label={copy.treeLabel} className={`hm-tree h-auto w-full text-[var(--gold-text)] ${played ? "play" : ""}`}>
            <ellipse cx="300" cy="446" rx="220" ry="12" fill="rgba(var(--fg-rgb),.08)" />
            {["M300 446 C 296 380, 304 330, 300 260|22", "M300 330 C 250 300, 210 290, 170 240|12", "M300 310 C 350 290, 390 270, 430 220|12", "M300 270 C 290 220, 300 180, 300 130|10", "M200 270 C 170 250, 140 250, 110 230 M410 245 C 440 240, 470 230, 495 200|7"].map((d) => {
              const [path, w] = d.split("|");
              return <path key={path} className="drw" d={path} stroke="#9C7418" strokeWidth={w} fill="none" strokeLinecap="round" />;
            })}
            {LEAVES.map((l, i) => {
              const on = l.gen <= gen;
              return <circle key={i} cx={l.x} cy={l.y} r={l.r} fill={on ? ["#E3B84A", "#FEEF9C", "#C3A346", "#9C7418"][i % 4] : "none"} stroke={on ? "none" : "currentColor"} strokeWidth="1.5" strokeDasharray={on ? undefined : "3 3"} style={{ transition: "fill .8s var(--ease)" }} />;
            })}
            {[["360", "420", 0], ["440", "300", 1], ["320", "90", 2]].map(([x, y, g]) => (
              <text key={g} x={x} y={y} fontSize="17" fontWeight="800" fill={gen >= (g as number) ? "currentColor" : "rgba(var(--fg-rgb),.75)"}>{copy.generations[g as number]}{gen >= (g as number) ? " ✓" : ""}</text>
            ))}
          </svg>
        </div>
        <div className="flex min-w-0 flex-[1_1_300px] flex-col items-center gap-4">
          <div className="relative aspect-[3/4] w-[min(100%,300px)] overflow-hidden rounded-[44px_44px_60px_60px] bg-[#14110d] text-white shadow-[inset_0_0_0_1px_rgba(254,239,156,.25)]">
            <div className="absolute inset-x-0 bottom-0 h-full transition-transform duration-1000 [transition-timing-function:cubic-bezier(.3,1.4,.5,1)]" style={{ transform: `translateY(${((1 - fill) * 100).toFixed(1)}%)`, background: "linear-gradient(180deg,#FFE7A0,#E3B84A 40%,#8A6414)" }}>
              <svg aria-hidden viewBox="0 0 600 26" preserveAspectRatio="none" className="absolute left-0 h-[26px] w-[200%] [animation:wave_5s_linear_infinite]" style={{ top: -22 }}><path d="M0 13 Q 37.5 0 75 13 T 150 13 T 225 13 T 300 13 T 375 13 T 450 13 T 525 13 T 600 13 V26 H0 Z" fill="#FFE7A0" /></svg>
            </div>
            {drops > 0 && (
              <div key={drops} aria-hidden className="pointer-events-none absolute inset-0">
                {[30, 52, 41].map((left, i) => (
                  <i key={i} className="demo-coin-drop absolute top-0" style={{ left: `${left}%`, animationDelay: `${i * 0.15}s` }}><CoinMedallion size={34} /></i>
                ))}
              </div>
            )}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center [text-shadow:0_2px_12px_rgba(0,0,0,.7)]">
              <span className="text-[13px]">{copy.jarLabel}</span>
              <b className="font-satoshi text-[34px]"><CountUp value={legacy} locale={lang} /></b>
            </div>
          </div>
          <DemoBadge label={copy.badge} />
          <button type="button" onClick={() => { if (setLegacy(copy.amount).ok) { setDrops((d) => d + 1); playTone("chime", useFundoraStore.getState().sound); } }} className="btn-gold min-h-[52px] text-center leading-tight">
            {copy.button}
          </button>
          <span className="sr-only" role="status">{formatNaira(legacy, lang)}</span>
        </div>
      </div>
    </div>
  );
}

/* ---------- Chapter 12: Our Advisory Approach ---------- */
const APPROACH_ICONS = ["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M9 12l2 2 4-4", "M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z", "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z", "M12 21v-6 M12 3a6 6 0 0 0-6 6c0 3 2 5 6 6 4-1 6-3 6-6a6 6 0 0 0-6-6z"];
export function ApproachChapter({ title, subtitle, eyebrow, items, copy }: { title: string; subtitle: string; eyebrow: string; items: { title: string; body: string }[]; copy: { open: string; close: string } }) {
  const [open, setOpen] = useState<number[]>([]);
  return (
    <div className="fx-wrap">
      <span className="text-xs font-bold tracking-[.14em] text-[var(--gold-text)] uppercase">{eyebrow}</span>
      <h2 className="font-satoshi mt-2.5 text-[34px] leading-[1.05] font-extrabold tracking-[-.03em] sm:text-[52px]">{title}</h2>
      <p className="mt-3.5 text-lg text-[rgba(var(--fg-rgb),.85)]">{subtitle}</p>
      <div className="mt-8 grid items-start gap-[18px] sm:grid-cols-2 lg:grid-cols-4">
        {items.map((t, i) => {
          const on = open.includes(i);
          return (
            <button key={t.title} type="button" aria-expanded={on} onClick={() => { setOpen((o) => (o.includes(i) ? o.filter((x) => x !== i) : [...o, i])); playTone("tap", useFundoraStore.getState().sound); }} className="glass flex min-h-[250px] flex-col items-start gap-3.5 rounded-[26px] p-[26px] text-left text-[var(--ink)] transition-[transform,border-color] duration-500 [transition-timing-function:var(--ease)] hover:-translate-y-1 hover:border-[rgba(254,239,156,.5)] active:scale-[.98]" style={{ borderColor: on ? "var(--hm-sel-line)" : undefined }}>
              <span aria-hidden className="fx-bob grid h-[70px] w-[70px] -rotate-6 place-items-center rounded-[22px]" style={{ animationDelay: `${-i * 1.6}s`, background: "radial-gradient(circle at 35% 25%, #FFF3C4, #E8C45A 50%, #8A6414)", boxShadow: "inset 0 -8px 14px rgba(0,0,0,.25), 0 16px 26px -10px rgba(0,0,0,.7)" }}>
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#3a2a08" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={APPROACH_ICONS[i % 4]} /></svg>
              </span>
              <b className="font-satoshi text-[22px]">{t.title}</b>
              <span className={`hm-approach-body grid transition-[grid-template-rows] duration-[var(--dur)] [transition-timing-function:var(--ease)] ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                <span className="overflow-hidden"><span aria-hidden={!on} className="block text-base leading-relaxed text-[rgba(var(--fg-rgb),.9)]">{t.body}</span></span>
              </span>
              <span className="mt-auto text-[13px] font-bold text-[var(--gold-text)]">{on ? copy.close : copy.open}</span>
            </button>
          );
        })}
      </div>
      <noscript><style>{`.hm-approach-body{grid-template-rows:1fr!important}`}</style></noscript>
    </div>
  );
}

/* ---------- Chapter 13: Leadership ---------- */
export function LeadershipChapter({ eyebrow, lead, name, role, body, more, tagline, imageAlt, follow, copy }: { eyebrow: string; lead: string; name: string; role: string; body: string; more: string[]; tagline: string; imageAlt: string; follow: { label: string; href: string; sr: string }; copy: { readMore: string; readLess: string } }) {
  const [open, setOpen] = useState(false);
  const [ref, inView] = useInView<HTMLDivElement>("0px 0px -15% 0px");
  const [played, setPlayed] = useState(false);
  if (inView && !played) setPlayed(true);
  return (
    <div className="fx-wrap">
      <div className="glass flex flex-wrap items-center gap-10 rounded-[36px] p-6 sm:p-9 lg:gap-12">
        <div ref={ref} className={`hm-clip hm-zoom relative aspect-[4/5] min-w-0 flex-[1_1_320px] overflow-hidden rounded-[26px] ${played ? "play" : ""}`}>
          <Image src="/images/seyi-abiodun-new.avif" alt={imageAlt} fill sizes="(min-width:1024px) 440px, 100vw" className="object-cover object-[50%_20%]" />
        </div>
        <div className="min-w-0 flex-[1_1_460px]">
          <span className="text-xs font-bold tracking-[.14em] text-[var(--gold-text)]">{eyebrow}</span>
          <p className="mt-3 text-[17px] text-[rgba(var(--fg-rgb),.8)]">{lead}</p>
          <h2 className="font-satoshi mt-2 text-[38px] leading-[1.05] font-extrabold tracking-[-.02em] sm:text-5xl">{name}</h2>
          <p className="mt-1.5 font-semibold">{role}</p>
          <p className="mt-4 text-[17px] leading-relaxed text-[rgba(var(--fg-rgb),.88)]">{body}</p>
          <div aria-live="polite">
            {open && more.map((m) => <p key={m} className="fx-pop mt-3 text-[17px] leading-relaxed text-[rgba(var(--fg-rgb),.88)]">{m}</p>)}
          </div>
          <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="mt-3 min-h-11 rounded-full border border-[var(--glass-border)] px-4 font-bold text-[var(--gold-text)] active:scale-95">{open ? copy.readLess : copy.readMore}</button>
          {tagline && <p className="mt-4 text-lg font-bold">{tagline}</p>}
          <div className="mt-5">
            <a href={follow.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1 font-bold text-[var(--gold-text)] hover:underline">{follow.label} <span aria-hidden>→</span><span className="sr-only"> ({follow.sr})</span></a>
          </div>
        </div>
      </div>
    </div>
  );
}
