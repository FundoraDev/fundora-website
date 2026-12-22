"use client";
import { useRef, useState, useSyncExternalStore } from "react";
import { useFundoraStore } from "@/lib/store/fundora-store";
import { playTone } from "@/lib/sound";
import CountUp, { formatNaira } from "../system/CountUp";
import DemoBadge from "../system/DemoBadge";
import "@/app/styles/demos.css";

export type AllocationFund = { id: string; name: string; /** SVG path for the 24x24 coin icon. */ icon: string };
export type AllocationCopy = {
  badge: string; // "Demo money · illustrative only"
  cashLabel: string; // "Demo cash available:"
  amountLabel: string; // "Amount to invest:"
  /** "Invest {amount} in {fund}" */
  investButton: string;
  fundsLabel: string; // accessible name of the coin group
  donutLabel: string; // "Allocation of your demo investments"
  investedLabel: string; // "Invested"
  disclaimer: string; // "Illustrative example with demo money. Not a forecast or financial advice."
  /** Screen-reader line after investing: "{amount} set aside in {fund}." */
  done: string;
};

const KEY = "fundora-alloc";
const EMPTY: Record<string, number> = {};
let current: Record<string, number> | null = null;
const listeners = new Set<() => void>();
function allocSnapshot() {
  if (current === null) {
    try {
      current = JSON.parse(sessionStorage.getItem(KEY) ?? "{}");
    } catch {
      current = {};
    }
  }
  return current as Record<string, number>;
}
const allocServerSnapshot = () => EMPTY;
function allocSubscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}
function setAlloc(next: Record<string, number>) {
  current = next;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  listeners.forEach((l) => l());
}
const onRestored = (cb: () => void) => useFundoraStore.persist.onFinishHydration(cb);
const C = 2 * Math.PI * 54;

/** The fund-coin demo: pick a fund coin, set ₦50k to ₦500k on the slider, invest demo
 *  money from the shared wallet and watch a particle stream flow into the donut. Shared
 *  by Home and Invest. All amounts are demo money; the wallet is the store. */
export default function AllocationDemo({
  funds,
  copy,
  lang = "en",
  min = 50_000,
  max = 500_000,
  step = 50_000,
  defaultAmount = 100_000,
  className = "",
}: {
  funds: AllocationFund[];
  copy: AllocationCopy;
  lang?: string;
  min?: number;
  max?: number;
  step?: number;
  defaultAmount?: number;
  className?: string;
}) {
  const cash = useFundoraStore((s) => s.cash);
  const invested = useFundoraStore((s) => s.invested);
  const [coin, setCoin] = useState(0);
  const [amount, setAmount] = useState(defaultAmount);
  const [burst, setBurst] = useState(0);
  const [msg, setMsg] = useState("");
  const [vec, setVec] = useState({ sx: 0, sy: 0, ex: 0, ey: 0 });
  const stage = useRef<HTMLDivElement>(null);
  const coinRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const donut = useRef<SVGSVGElement>(null);
  
  // Allocation per fund is local to the demo (the wallet only knows the total). It is kept for
  // the visit, and treated as empty whenever the restored wallet shows nothing invested.
  const stored = useSyncExternalStore(allocSubscribe, allocSnapshot, allocServerSnapshot);
  const restored = useSyncExternalStore(onRestored, () => useFundoraStore.persist.hasHydrated(), () => false);
  const alloc = restored && invested === 0 ? EMPTY : stored;

  const total = funds.reduce((n, f) => n + (alloc[f.id] ?? 0), 0);
  const lens = funds.map((f) => (total ? ((alloc[f.id] ?? 0) / total) * C : 0));
  const segs = funds.map((f, i) => ({ f, len: lens[i], off: -lens.slice(0, i).reduce((a, b) => a + b, 0), col: `var(--alloc-${(i % 3) + 1})` }));

  const invest = () => {
    const fund = funds[coin];
    const res = useFundoraStore.getState().invest(amount);
    if (!res.ok) return;
    setAlloc({ ...alloc, [fund.id]: (alloc[fund.id] ?? 0) + amount });
    const sr = stage.current?.getBoundingClientRect();
    const cr = coinRefs.current[coin]?.getBoundingClientRect();
    const dr = donut.current?.getBoundingClientRect();
    if (sr && cr && dr) setVec({ sx: cr.left + cr.width / 2 - sr.left, sy: cr.top + cr.height / 2 - sr.top, ex: dr.left + dr.width / 2 - sr.left, ey: dr.top + dr.height / 2 - sr.top });
    setBurst((n) => n + 1);
    setMsg(copy.done.replace("{amount}", formatNaira(amount, lang)).replace("{fund}", fund.name));
    playTone("chime", useFundoraStore.getState().sound);
  };

  return (
    <div ref={stage} className={`glass relative flex flex-wrap items-center gap-8 rounded-[32px] p-5 sm:p-8 ${className}`}>
      {burst > 0 && (
        <div key={burst} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[32px]">
          {Array.from({ length: 10 }, (_, i) => (
            <i key={i} className="demo-dot" style={{ ["--sx" as string]: `${vec.sx}px`, ["--sy" as string]: `${vec.sy}px`, ["--ex" as string]: `${vec.ex}px`, ["--ey" as string]: `${vec.ey}px`, animationDelay: `${i * 0.05}s` }} />
          ))}
        </div>
      )}
      <div className="min-w-0 flex-[999_1_520px]">
        <div className="flex flex-wrap items-center gap-3 text-sm text-[rgba(var(--fg-rgb),.8)]">
          <span aria-hidden className="grid h-9 w-9 place-items-center rounded-xl bg-[rgba(254,239,156,.16)] font-extrabold text-[var(--gold-text)]">₦</span>
          <span>
            {copy.cashLabel} <b className="text-[var(--ink)]"><CountUp value={cash} locale={lang} /></b>
          </span>
          <DemoBadge label={copy.badge} />
        </div>
        <div role="group" aria-label={copy.fundsLabel} className="mt-6 grid grid-cols-3 gap-3 sm:gap-4">
          {funds.map((f, i) => {
            const on = coin === i;
            const share = Math.min(1, (alloc[f.id] ?? 0) / max);
            return (
              <button
                key={f.id}
                ref={(el) => {
                  coinRefs.current[i] = el;
                }}
                type="button"
                aria-pressed={on}
                onClick={() => setCoin(i)}
                className={`flex flex-col items-center gap-2.5 rounded-3xl border px-2 py-4 transition-[transform,background-color,border-color] duration-[450ms] [transition-timing-function:var(--pop)] active:scale-95 ${on ? "-translate-y-1.5 border-[rgba(254,239,156,.7)] bg-[rgba(254,239,156,.14)]" : "border-[rgba(var(--fg-rgb),.12)] bg-[rgba(var(--fg-rgb),.03)]"}`}
              >
                <span className="relative grid h-[88px] w-[88px] place-items-center sm:h-[112px] sm:w-[112px]">
                  <svg viewBox="0 0 120 120" aria-hidden className="absolute inset-0 -rotate-90">
                    <circle cx="60" cy="60" r="56" fill="none" strokeWidth="6" stroke="var(--demo-track)" />
                    <circle cx="60" cy="60" r="56" fill="none" strokeWidth="6" strokeLinecap="round" stroke="var(--gold-1)" strokeDasharray={`${share * 352} 352`} style={{ transition: "stroke-dasharray .9s var(--ease)" }} />
                  </svg>
                  <span className="fx-bob grid h-[68px] w-[68px] place-items-center rounded-full sm:h-[92px] sm:w-[92px]" style={{ animationDelay: `${-i * 2}s`, background: "radial-gradient(circle at 35% 30%, #FFF3C4, #E8C45A 55%, #9C7418)", boxShadow: "inset 0 -6px 12px rgba(0,0,0,.25), 0 12px 24px -8px rgba(0,0,0,.6)" }}>
                    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#3a2a08" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d={f.icon} />
                    </svg>
                  </span>
                </span>
                <b className="text-center text-[13px] leading-tight sm:text-sm">{f.name}</b>
                <span className="text-[13px] text-[var(--gold-text)] tabular-nums">{formatNaira(alloc[f.id] ?? 0, lang)}</span>
              </button>
            );
          })}
        </div>
        <label className="mt-6 flex flex-col gap-2.5 text-sm text-[rgba(var(--fg-rgb),.85)]">
          {copy.amountLabel}
          <b className="font-satoshi text-[26px] text-[var(--ink)] tabular-nums">{formatNaira(amount, lang)}</b>
          <input type="range" min={min} max={max} step={step} value={amount} onChange={(e) => setAmount(+e.target.value)} className="h-6 w-full accent-[#C3A346]" aria-valuetext={formatNaira(amount, lang)} />
        </label>
        <button type="button" onClick={invest} className="btn-gold mt-5 min-h-[52px] max-w-full py-2 text-left leading-tight">
          {copy.investButton.replace("{amount}", formatNaira(amount, lang)).replace("{fund}", funds[coin].name)} <span aria-hidden>→</span>
        </button>
        <p role="status" aria-live="polite" className="sr-only">{msg}</p>
      </div>
      <div className="flex min-w-0 flex-[1_1_240px] flex-col items-center gap-3.5">
        <svg ref={donut} viewBox="0 0 140 140" width="220" height="220" role="img" aria-label={copy.donutLabel} className="max-w-full">
          <circle cx="70" cy="70" r="54" fill="none" strokeWidth="18" stroke="var(--demo-track)" />
          {segs.map((s) => (
            <circle key={s.f.id} cx="70" cy="70" r="54" fill="none" stroke={s.col} strokeWidth="18" strokeDasharray={`${s.len.toFixed(1)} ${(C - s.len).toFixed(1)}`} strokeDashoffset={s.off.toFixed(1)} transform="rotate(-90 70 70)" style={{ transition: "stroke-dasharray .9s var(--ease), stroke-dashoffset .9s var(--ease)" }} />
          ))}
          <text x="70" y="66" textAnchor="middle" fontSize="11" fill="currentColor" opacity=".75">{copy.investedLabel}</text>
          <text x="70" y="84" textAnchor="middle" fontSize="14" fontWeight="800" fill="currentColor">{formatNaira(invested, lang)}</text>
        </svg>
        <ul className="flex flex-col gap-1.5 text-[13px]">
          {segs.map((s) => (
            <li key={s.f.id} className="flex items-center gap-2">
              <i aria-hidden className="h-2.5 w-2.5 rounded-[3px]" style={{ background: s.col }} />
              {s.f.name}
            </li>
          ))}
        </ul>
        <p className="text-center text-xs text-[rgba(var(--fg-rgb),.7)]">{copy.disclaimer}</p>
      </div>
    </div>
  );
}
