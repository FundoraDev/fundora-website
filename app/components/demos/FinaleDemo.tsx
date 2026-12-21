"use client";
import { useEffect, useRef, useState } from "react";
import { useFundoraStore, COVERS, DEMO_START } from "@/lib/store/fundora-store";
import { formatNaira } from "../system/CountUp";
import DemoBadge from "../system/DemoBadge";
import "@/app/styles/demos.css";

export type FinaleCopy = {
  /** Small gold line above the heading. */
  eyebrow?: string;
  /** Heading: `before` is plain, `highlight` is gold. */
  title?: { before: string; highlight: string };
  body?: string;
  /** Labels for the summary rows. */
  rows: { invested: string; legacy: string; cash: string; protected: string };
  /** "Demo money · illustrative only". */
  badge: string;
  /** Extra caution line under the summary. */
  note?: string;
  refill: string;
  /** Short bullet list shown under the summary. */
  bullets?: string[];
  /** Screen-reader text announced after a refill. */
  refilled?: string;
};

const CONFETTI = Array.from({ length: 30 }, (_, i) => ({
  x: `${(i * 29) % 100}%`,
  col: ["#FEEF9C", "#E3B84A", "#fff", "#C3A346", "#FFF6C8"][i % 5],
  d: `${((i % 10) * 0.06).toFixed(2)}s`,
}));

/** "Your wealth, in your pocket": the demo plan summary (from the demo wallet), a
 *  "Refill the demo wallet" button with confetti, and optional `actions` (store
 *  buttons) and `aside` (QR code, coin). The whole card is the confetti stage. */
export default function FinaleDemo({
  copy,
  lang = "en",
  actions,
  aside,
  className = "",
}: {
  copy: FinaleCopy;
  lang?: string;
  actions?: React.ReactNode;
  aside?: React.ReactNode;
  className?: string;
}) {
  const cash = useFundoraStore((s) => s.cash);
  const invested = useFundoraStore((s) => s.invested);
  const legacy = useFundoraStore((s) => s.legacy);
  const covers = useFundoraStore((s) => s.covers.length);
  const [burst, setBurst] = useState(0);
  const [announce, setAnnounce] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const rows = [
    { name: copy.rows.invested, value: formatNaira(invested, lang), w: Math.min(100, (invested / DEMO_START) * 100) },
    { name: copy.rows.legacy, value: formatNaira(legacy, lang), w: Math.min(100, (legacy / DEMO_START) * 100) },
    { name: copy.rows.cash, value: formatNaira(cash, lang), w: Math.min(100, (cash / DEMO_START) * 100) },
    { name: copy.rows.protected, value: `${covers}/${COVERS.length}`, w: (covers / COVERS.length) * 100 },
  ];

  const refill = () => {
    useFundoraStore.getState().refill();
    setBurst((n) => n + 1);
    setAnnounce(copy.refilled ?? "");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAnnounce(""), 4000);
  };

  return (
    <div className={`glass relative overflow-hidden rounded-[var(--r-lg)] p-6 sm:p-10 lg:p-[52px] ${className}`} style={{ backgroundImage: "radial-gradient(60% 80% at 10% 0%, rgba(254,239,156,.18), transparent 60%)" }}>
      {burst > 0 && (
        <div key={burst} aria-hidden className="pointer-events-none absolute inset-0">
          {CONFETTI.map((c, i) => (
            <i key={i} className="demo-confetti" style={{ left: c.x, background: c.col, animationDelay: c.d }} />
          ))}
        </div>
      )}
      <div className="relative flex flex-wrap items-center gap-10 lg:gap-12">
        <div className="min-w-0 flex-[999_1_480px]">
          {copy.eyebrow && <p className="text-xs font-bold tracking-[.14em] text-[var(--gold-text)] uppercase">{copy.eyebrow}</p>}
          {copy.title && (
            <h2 className="font-satoshi mt-2 text-[40px] leading-[1.02] font-extrabold tracking-[-.035em] text-balance sm:text-[56px]">
              {copy.title.before} <span className="fx-gold-text">{copy.title.highlight}</span>
            </h2>
          )}
          {copy.body && <p className="mt-4 max-w-xl text-lg text-pretty text-[rgba(var(--fg-rgb),.82)]">{copy.body}</p>}
          <div className="mt-5 flex max-w-[520px] flex-col gap-2.5">
            <DemoBadge label={copy.badge} className="self-start" />
            <ul className="flex flex-col gap-2.5">
              {rows.map((r) => (
                <li key={r.name} className="flex items-center gap-3 text-sm">
                  <span className="w-[104px] shrink-0 text-[rgba(var(--fg-rgb),.78)] sm:w-[120px]">{r.name}</span>
                  <span aria-hidden className="h-2.5 flex-1 overflow-hidden rounded-full bg-[rgba(var(--fg-rgb),.1)]">
                    <i className="block h-full rounded-full transition-[width] duration-1000 [transition-timing-function:var(--ease)]" style={{ width: `${r.w}%`, background: "linear-gradient(90deg,#C3A346,#FEEF9C)" }} />
                  </span>
                  <b className="w-[104px] shrink-0 text-right tabular-nums">{r.value}</b>
                </li>
              ))}
            </ul>
            {copy.note && <p className="text-xs text-[rgba(var(--fg-rgb),.7)]">{copy.note}</p>}
          </div>
          {copy.bullets && (
            <ul className="mt-5 flex flex-col gap-2 text-[15px]">
              {copy.bullets.map((b) => (
                <li key={b} className="flex gap-2.5">
                  <span aria-hidden className="text-[var(--gold-text)]">✓</span>
                  {b}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            {actions}
            <button type="button" onClick={refill} className="min-h-[52px] rounded-full border border-[var(--glass-border)] bg-transparent px-6 font-semibold text-[var(--gold-text)] transition-transform hover:-translate-y-0.5 active:scale-95">
              {copy.refill}
            </button>
          </div>
          <p role="status" aria-live="polite" className="sr-only">{announce}</p>
        </div>
        {aside && <div className="flex min-w-0 flex-[1_1_260px] flex-col items-center gap-4">{aside}</div>}
      </div>
    </div>
  );
}
