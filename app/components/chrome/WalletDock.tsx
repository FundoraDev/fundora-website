"use client";
import { useState } from "react";
import { useFundoraStore, COVERS } from "@/lib/store/fundora-store";
import CountUp from "../system/CountUp";
import DemoBadge from "../system/DemoBadge";
import type { MotionCopy } from "@/i18n/motion/en";

/** Demo wallet dock. Bottom-right on desktop, balance-only on mobile. The demo
 *  label is always visible (compliance). Changes are announced to screen readers. */
export default function WalletDock({ copy, lang, showRefill = false }: { copy: MotionCopy["demo"]; lang: string; showRefill?: boolean }) {
  const { cash, invested, covers, legacy, refill, announce } = useFundoraStore();
  const [open, setOpen] = useState(true);
  return (
    <aside aria-label={copy.walletLabel} className="fx glass fixed bottom-4 left-4 z-[60] max-w-[calc(100vw-6rem)] md:max-w-[calc(100vw-2rem)] rounded-[var(--r-sm)] p-3 text-[var(--ink)] md:bottom-6 md:left-6">
      <div className="flex items-center justify-between gap-3">
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={open ? copy.collapse : copy.expand} className="flex items-baseline gap-2 text-left">
          <span className="text-[11px] font-semibold tracking-wider uppercase text-[rgba(var(--fg-rgb),.6)]">{copy.cash}</span>
          <CountUp value={cash} locale={lang} className="font-satoshi text-lg font-extrabold" />
        </button>
        {showRefill && (
          <button type="button" onClick={refill} className="rounded-full border border-[var(--glass-border)] px-3 py-1 text-xs font-bold text-[var(--gold-text)]">
            {copy.refill}
          </button>
        )}
      </div>
      <div className={`grid transition-[grid-template-rows] duration-[var(--dur)] ${open ? "mt-2 grid-rows-[1fr]" : "grid-rows-[0fr]"} max-md:hidden`}>
        <dl className="grid grid-cols-3 gap-3 overflow-hidden text-xs">
          <div><dt className="text-[rgba(var(--fg-rgb),.6)]">{copy.invested}</dt><dd className="font-bold"><CountUp value={invested} locale={lang} /></dd></div>
          <div><dt className="text-[rgba(var(--fg-rgb),.6)]">{copy.protected}</dt><dd className="font-bold">{covers.length}/{COVERS.length}</dd></div>
          <div><dt className="text-[rgba(var(--fg-rgb),.6)]">{copy.legacy}</dt><dd className="font-bold"><CountUp value={legacy} locale={lang} /></dd></div>
        </dl>
      </div>
      <DemoBadge label={copy.badge} className="mt-2" />
      <p role="status" aria-live="polite" className="sr-only">{announce}</p>
    </aside>
  );
}
