"use client";
import Image from "next/image";
import ThemedImage from "@/app/components/system/ThemedImage";
import { useRef, useState } from "react";
import { useFundoraStore, type Cover } from "@/lib/store/fundora-store";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";
import { playTone } from "@/lib/sound";
import DemoBadge from "../system/DemoBadge";
import "@/app/styles/demos.css";

export type CoverDef = { id: Cover; name: string; desc: string; /** Demo cost taken from the wallet when switched on (default 0: no premium is shown). */ cost?: number };
export type CoverCardCopy = {
  brand: string; // "fundora insure"
  demo: string; // "Demo"
  policyholder: string; // "Policyholder"
  policyholderName: string; // "Demo Family"
  /** "{n}/{total} covers on" */
  coversOn: string;
  backTitle: string; // "Your cover (demo)"
  on: string;
  off: string;
  flip: string; // "Turn the card over"
  /** "Fundora Insure demo card, {design} design" */
  cardLabel: string;
  designsLabel: string; // "Card design"
  /** "{name} design" */
  designLabel: string;
  switchesLabel: string; // "Covers"
  /** "{n} of {total} covers on" */
  meterMsg: string;
  fullMsg: string; // "Fully covered (demo)"
  badge: string;
};
export type CoverSkin = { id: string; name: string };

// Three designs, keyed by position. The card is a device mock-up: it keeps its own colours in both themes.
const SKINS = [
  { bg: "radial-gradient(90% 120% at 0 0, rgba(254,239,156,.35), transparent 60%), linear-gradient(135deg,#1c160a,#07060a)", fg: "#fff", swatch: "linear-gradient(135deg,#1c160a,#07060a)" },
  { bg: "radial-gradient(90% 120% at 0 0, rgba(255,255,255,.6), transparent 60%), linear-gradient(135deg,#FFF1B8,#E3C25E 55%,#9C7418)", fg: "#1a1208", swatch: "linear-gradient(135deg,#FFF1B8,#E3C25E 55%,#9C7418)" },
  { bg: "radial-gradient(90% 120% at 0 0, rgba(255,255,255,.9), transparent 60%), linear-gradient(135deg,#f7f2e4,#d9cfb5)", fg: "#1a1208", swatch: "linear-gradient(135deg,#f7f2e4,#d9cfb5)" },
] as const;

const fmt = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ""));

/** The drag-to-flip "fundora insure" card with three designs and one switch per cover.
 *  Drag the card sideways to turn it over, or use the "Turn the card over" button
 *  (keyboard friendly). Covers live in the shared demo wallet. Pass `shield` to add the
 *  shield picture that brightens as covers go on, with a ring meter. */
export default function CoverCard({
  covers,
  skins,
  copy,
  logo = "/fundora.png",
  shield,
  className = "",
}: {
  covers: CoverDef[];
  skins: [CoverSkin, CoverSkin, CoverSkin];
  copy: CoverCardCopy;
  logo?: string;
  shield?: { src: string; alt: string };
  className?: string;
}) {
  const active = useFundoraStore((s) => s.covers);
  const toggleCover = useFundoraStore((s) => s.toggleCover);
  const [skin, setSkin] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const card = useRef<HTMLDivElement>(null);
  const ry = useRef(0);
  const drag = useRef<{ x: number; base: number; cur: number } | null>(null);

  const count = covers.filter((c) => active.includes(c.id)).length;
  const total = covers.length;
  const set = (rx: number, y: number) => {
    card.current?.style.setProperty("--rx", `${rx}deg`);
    card.current?.style.setProperty("--ry", `${y}deg`);
  };
  const settle = () => {
    const turns = Math.round(ry.current / 180);
    ry.current = turns * 180;
    set(0, ry.current);
    setFlipped(Math.abs(turns) % 2 === 1);
  };
  const flip = () => {
    ry.current += 180;
    set(0, ry.current);
    setFlipped(Math.abs(Math.round(ry.current / 180)) % 2 === 1);
  };
  const s = SKINS[skin];
  const skinName = skins[skin].name;

  const face = "demo-face absolute inset-0 box-border flex flex-col overflow-hidden rounded-[26px] p-[26px]";
  return (
    <div className={`flex flex-wrap items-center gap-10 lg:gap-12 ${className}`}>
      <div className="flex min-w-0 flex-[1_1_380px] flex-col items-center gap-4">
        <div className="w-[min(100%,460px)]" style={{ perspective: 1400 }}>
          <div
            ref={card}
            role="img"
            aria-label={fmt(copy.cardLabel, { design: skinName })}
            className="demo-card3d relative aspect-[1.586/1] w-full cursor-grab select-none active:cursor-grabbing"
            style={{ touchAction: "pan-y", ["--sx" as string]: "50%", ["--sy" as string]: "30%" }}
            onPointerDown={(e) => {
              drag.current = { x: e.clientX, base: ry.current, cur: ry.current };
              card.current?.setAttribute("data-drag", "");
              try {
                card.current?.setPointerCapture(e.pointerId);
              } catch {}
            }}
            onPointerMove={(e) => {
              const el = card.current;
              if (!el) return;
              const r = el.getBoundingClientRect();
              const x = (e.clientX - r.left) / r.width;
              const y = (e.clientY - r.top) / r.height;
              el.style.setProperty("--sx", `${(x * 100).toFixed(1)}%`);
              el.style.setProperty("--sy", `${(y * 100).toFixed(1)}%`);
              const d = drag.current;
              if (d) {
                d.cur = d.base + (e.clientX - d.x) * 0.6;
                set(0, d.cur);
                ry.current = d.cur;
              } else if (e.pointerType === "mouse" && !prefersReducedMotion()) set(+((0.5 - y) * 10).toFixed(2), +(ry.current + (x - 0.5) * 16).toFixed(2));
            }}
            onPointerUp={() => {
              if (!drag.current) return;
              drag.current = null;
              card.current?.removeAttribute("data-drag");
              settle();
            }}
            onPointerCancel={() => {
              drag.current = null;
              card.current?.removeAttribute("data-drag");
              settle();
            }}
            onPointerLeave={() => {
              if (drag.current) return;
              set(0, ry.current);
            }}
          >
            <div aria-hidden={flipped} className={face} style={{ background: s.bg, color: s.fg, justifyContent: "space-between", boxShadow: "0 40px 80px -30px rgba(0,0,0,.9), inset 0 1px 0 rgba(255,255,255,.3)" }}>
              <div className="flex items-center justify-between">
                <span className="font-satoshi flex items-center gap-2 text-[22px] font-extrabold">
                  <Image src={logo} alt="" width={28} height={28} className="rounded-md" />
                  {copy.brand}
                </span>
                <span className="rounded-full px-2.5 py-1 text-xs font-bold" style={{ background: "rgba(128,128,128,.25)" }}>{copy.demo}</span>
              </div>
              <span className="h-10 w-[52px] rounded-lg" style={{ background: "linear-gradient(135deg,#FFF3C4,#C3A346)", boxShadow: "inset 0 0 0 1px rgba(0,0,0,.2)" }} />
              <div className="flex items-end justify-between">
                <span className="text-[15px] leading-snug">
                  <span className="block text-[11px] opacity-75">{copy.policyholder}</span>
                  <b>{copy.policyholderName}</b>
                </span>
                <span className="text-[13px] opacity-85">{fmt(copy.coversOn, { n: count, total })}</span>
              </div>
              <div aria-hidden className="pointer-events-none absolute inset-0 opacity-75 mix-blend-color-dodge" style={{ background: "radial-gradient(60% 80% at var(--sx) var(--sy), rgba(255,255,255,.55), rgba(254,239,156,.15) 40%, transparent 70%)" }} />
            </div>
            <div aria-hidden={!flipped} className={`${face} gap-2.5`} style={{ background: s.bg, color: s.fg, transform: "rotateY(180deg)" }}>
              <b className="font-satoshi text-lg">{copy.backTitle}</b>
              {covers.map((c) => (
                <span key={c.id} className="flex justify-between rounded-[10px] px-3 py-2 text-sm" style={{ background: "rgba(128,128,128,.2)" }}>
                  <span>{c.name}</span>
                  <b>{active.includes(c.id) ? copy.on : copy.off}</b>
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button type="button" onClick={flip} className="glass min-h-11 rounded-full px-[18px] font-semibold text-[var(--ink)] active:scale-95">
            {copy.flip}
          </button>
          <div role="group" aria-label={copy.designsLabel} className="flex gap-2">
            {SKINS.map((k, i) => (
              <button
                key={skins[i].id}
                type="button"
                aria-pressed={skin === i}
                aria-label={fmt(copy.designLabel, { name: skins[i].name })}
                onClick={() => setSkin(i)}
                className="relative h-11 w-11 rounded-full border-2 active:scale-95"
                style={{ background: k.swatch, borderColor: skin === i ? "var(--gold-1)" : "rgba(var(--fg-rgb),.3)" }}
              >
                {skin === i && <span aria-hidden className="absolute inset-[3px] rounded-full border-2 border-[rgba(254,239,156,.9)]" />}
              </button>
            ))}
          </div>
        </div>
        <DemoBadge label={copy.badge} />
      </div>
      <div className="glass flex min-w-0 flex-[1_1_380px] flex-wrap items-center gap-6 rounded-[30px] p-5 sm:p-7">
        {shield && (
          <div className="relative mx-auto h-[188px] w-[180px] flex-none overflow-hidden rounded-3xl bg-[var(--stage-bg)]">
            <ThemedImage
              src={shield.src}
              alt={shield.alt}
              fill
              sizes="180px"
              className="object-cover fx-art-fx"
              style={{ "--b": (0.45 + (count / total) * 0.6).toFixed(2), "--s": (0.4 + (count / total) * 0.8).toFixed(2), transform: `scale(${(1 + (count / total) * 0.12).toFixed(2)})`, transition: "filter .7s, transform .7s var(--pop)" } as React.CSSProperties}
            />
            <span className="font-satoshi absolute bottom-2.5 left-1/2 -translate-x-1/2 rounded-full bg-[rgba(10,10,10,.75)] px-2.5 py-1 text-sm font-extrabold whitespace-nowrap text-white">{fmt(copy.coversOn, { n: count, total })}</span>
          </div>
        )}
        <div className="flex min-w-[220px] flex-1 flex-col gap-2.5">
          <div className="flex items-center gap-3">
            <svg viewBox="0 0 52 52" width="52" height="52" aria-hidden className="-rotate-90 flex-none">
              <circle cx="26" cy="26" r="21" fill="none" strokeWidth="7" stroke="var(--demo-track)" />
              <circle cx="26" cy="26" r="21" fill="none" strokeWidth="7" strokeLinecap="round" stroke="var(--gold-1)" strokeDasharray={`${(count / total) * 132} 132`} style={{ transition: "stroke-dasharray .8s var(--ease)" }} />
            </svg>
            <b role="status" aria-live="polite" className="text-[15px]">{count === total ? copy.fullMsg : fmt(copy.meterMsg, { n: count, total })}</b>
          </div>
          <div role="group" aria-label={copy.switchesLabel} className="flex flex-col gap-2.5">
            {covers.map((c) => {
              const on = active.includes(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  role="switch"
                  aria-checked={on}
                  onClick={() => {
                    const res = toggleCover(c.id, c.cost ?? 0);
                    if (res.ok) playTone(on ? "tap" : "chime", useFundoraStore.getState().sound);
                  }}
                  className="flex min-h-[52px] items-center justify-between gap-3 rounded-[14px] border border-[rgba(var(--fg-rgb),.14)] bg-[rgba(var(--fg-rgb),.05)] px-3.5 py-1.5 text-left text-sm font-semibold text-[var(--ink)] active:scale-[.98]"
                >
                  <span>
                    <span className="block">{c.name}</span>
                    <span className="block text-xs font-normal text-[rgba(var(--fg-rgb),.72)]">{c.desc}</span>
                  </span>
                  <span aria-hidden className="relative h-[26px] w-11 flex-none rounded-full transition-colors" style={{ background: on ? "#C9A23A" : "rgba(var(--fg-rgb),.22)" }}>
                    <i className="absolute top-[3px] h-5 w-5 rounded-full bg-white transition-[left] duration-[350ms] [transition-timing-function:var(--pop)]" style={{ left: on ? 21 : 3 }} />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
