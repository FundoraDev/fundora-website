"use client";
import Image from "next/image";
import { useState } from "react";
import { useFundoraStore } from "@/lib/store/fundora-store";
import { playTone } from "@/lib/sound";
import { useInView } from "@/lib/motion/use-in-view";
import GoldUnderline from "../system/GoldUnderline";

export function ValuesChapter({ title, values, lines, copy }: { title: { before: string; highlight: string }; values: string[]; lines: string[]; copy: { tapHint: string; tablistLabel: string } }) {
  const [sel, setSel] = useState(0);
  const [n, setN] = useState(0);
  const [mq, inView] = useInView<HTMLDivElement>();
  const pick = (i: number) => {
    setSel(i);
    setN((x) => x + 1);
    playTone("tap", useFundoraStore.getState().sound);
  };
  const onKey = (e: React.KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const to = (sel + d + values.length) % values.length;
    pick(to);
    requestAnimationFrame(() => document.getElementById(`hm-value-${to}`)?.focus());
  };
  const marquee = Array.from({ length: 4 }).flatMap(() => values.flatMap((v) => [v, "·"]));
  return (
    <>
      <div className="fx-wrap text-center">
        <h2 className="font-satoshi mx-auto max-w-4xl text-[32px] leading-[1.08] font-extrabold tracking-[-.03em] text-balance sm:text-5xl">
          {title.before} <GoldUnderline><span className="fx-gold-text">{title.highlight}</span></GoldUnderline>
        </h2>
        <div role="tablist" aria-label={copy.tablistLabel} onKeyDown={onKey} className="mt-9 flex flex-wrap justify-center gap-3.5">
          {values.map((v, i) => (
            <button
              key={v}
              id={`hm-value-${i}`}
              role="tab"
              type="button"
              aria-selected={sel === i}
              aria-controls="hm-value-panel"
              tabIndex={sel === i ? 0 : -1}
              onClick={() => pick(i)}
              className="font-satoshi min-h-14 rounded-full border px-6 text-xl font-extrabold transition-[transform,background-color,color,border-color] duration-[450ms] [transition-timing-function:var(--pop)] active:scale-95 sm:min-h-16 sm:px-7 sm:text-[26px]"
              style={{ transform: sel === i ? "scale(1.06)" : undefined, background: sel === i ? "#FEEF9C" : "rgba(var(--fg-rgb),.04)", color: sel === i ? "#0A0A0A" : "var(--ink)", borderColor: sel === i ? "#FEEF9C" : "rgba(var(--fg-rgb),.22)" }}
            >
              {v}
            </button>
          ))}
        </div>
        <p id="hm-value-panel" role="tabpanel" aria-live="polite" key={n} className={`mx-auto mt-6 min-h-[34px] max-w-[680px] text-xl leading-relaxed text-[rgba(var(--fg-rgb),.9)] sm:text-[21px] ${n ? "fx-pop" : ""}`}>{lines[sel]}</p>
        <span className="mt-1.5 block text-[13px] text-[rgba(var(--fg-rgb),.7)]">{copy.tapHint}</span>
      </div>
      <div aria-hidden ref={mq} className={`mt-14 overflow-hidden border-y border-[var(--glass-border)] py-4 whitespace-nowrap ${inView ? "" : "fx-paused"}`}>
        <div className="fx-marquee font-satoshi inline-flex gap-12 text-[22px] font-extrabold text-[var(--gold-text)]">
          {marquee.concat(marquee).map((m, i) => (
            <span key={i}>{m}</span>
          ))}
        </div>
      </div>
    </>
  );
}

export type Audience = { text: string; icon: string; panel: { name: string; desc: string; items: string[]; cta: string; href: string; external?: boolean; sr?: string } };

export function AudienceChapter({ title, subtitle, image, audiences, copy }: { title: string; subtitle: string; image: string; audiences: Audience[]; copy: { panelEyebrow: string; pick: string; selected: string } }) {
  const [sel, setSel] = useState(-1);
  const setWorld = useFundoraStore((s) => s.setWorld);
  const a = sel > -1 ? audiences[sel] : null;
  return (
    <div className="fx-wrap">
      <div className="relative mb-12 h-[260px] overflow-hidden rounded-[32px]">
        <Image src={image} alt="" fill sizes="(min-width:1200px) 1200px, 100vw" className="object-cover" />
        <div aria-hidden className="absolute inset-0" style={{ background: "var(--image-overlay)" }} />
        <div className="absolute right-6 bottom-7 left-6 sm:right-10 sm:bottom-9 sm:left-10">
          <h2 className="font-satoshi text-[30px] leading-[1.05] font-extrabold tracking-[-.03em] text-balance sm:text-5xl">{title}</h2>
          <p className="mt-2.5 text-lg text-[rgba(var(--fg-rgb),.85)]">{subtitle}</p>
        </div>
      </div>
      <div className="grid gap-5 md:grid-cols-3">
        {audiences.map((c, i) => {
          const on = sel === i;
          return (
            <button
              key={c.text}
              type="button"
              aria-pressed={on}
              onClick={() => {
                setSel(i);
                setWorld(i === 1 ? "families" : "professionals");
                playTone("chime", useFundoraStore.getState().sound);
              }}
              className="glass group relative flex min-h-[230px] flex-col items-start gap-[18px] overflow-hidden rounded-[26px] p-7 text-left text-[var(--ink)] transition-[transform,border-color,box-shadow] duration-500 [transition-timing-function:var(--ease)] hover:-translate-y-1 hover:border-[rgba(254,239,156,.5)] active:scale-[.98]"
              style={{ borderColor: on ? "var(--hm-sel-line)" : undefined, transform: on ? "translateY(-8px)" : undefined, boxShadow: on ? "0 30px 60px -24px rgba(227,194,94,.4)" : undefined }}
            >
              <span aria-hidden className="fx-bob grid h-[60px] w-[60px] place-items-center rounded-[18px]" style={{ animationDelay: `${-i * 2}s`, background: "radial-gradient(circle at 35% 25%, #FFF3C4, #E8C45A 50%, #8A6414)", boxShadow: "inset 0 -6px 10px rgba(0,0,0,.25), 0 14px 22px -10px rgba(0,0,0,.7)" }}>
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#3a2a08" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={c.icon} /></svg>
              </span>
              <p className="font-satoshi text-[22px] leading-snug font-bold">{c.text}</p>
              <span className="mt-auto font-bold text-[var(--gold-text)]">{on ? copy.selected : copy.pick} <span aria-hidden>→</span></span>
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        {a && (
          <div key={sel} className="glass fx-pop mt-5 flex flex-wrap items-center gap-7 rounded-[26px] border-[var(--hm-sel-line)] p-6 sm:p-8">
            <div className="min-w-0 flex-[1_1_380px]">
              <span className="text-xs font-bold tracking-[.14em] text-[var(--gold-text)] uppercase">{copy.panelEyebrow}</span>
              <h3 className="font-satoshi mt-2 text-[28px] font-extrabold sm:text-3xl">{a.panel.name}</h3>
              <p className="mt-2.5 leading-relaxed text-[rgba(var(--fg-rgb),.85)]">{a.panel.desc}</p>
            </div>
            <ul className="flex min-w-0 flex-[1_1_260px] flex-col gap-2.5 text-[15px]">
              {a.panel.items.map((it) => (
                <li key={it} className="flex items-center gap-2.5">
                  <span aria-hidden className="grid h-[22px] w-[22px] flex-none place-items-center rounded-full bg-[#FEEF9C] text-xs font-bold text-[#0A0A0A]">✓</span>
                  {it}
                </li>
              ))}
            </ul>
            <a href={a.panel.href} {...(a.panel.external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="btn-gold min-h-[52px] px-6">
              {a.panel.cta}
              {a.panel.sr && <span className="sr-only"> ({a.panel.sr})</span>}
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
