"use client";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { Flip } from "gsap/Flip";
import { gsap, loadPlugin } from "@/lib/motion/gsap";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";
import Tabs from "@/app/components/system/Tabs";
import TiltCard from "@/app/components/system/TiltCard";
import DemoBadge from "@/app/components/system/DemoBadge";
import { AppDownloadButton } from "@/app/components/AppDownload";
import Drawer from "./Drawer";

export type Product = { id: string; title: string; body: string; cat: CatId; hasRate: boolean; icon: string };
export type CatId = "stocks" | "fixed" | "savings" | "managed";
type Labels = {
  title: string;
  startLabel: string;
  filterLabel: string;
  cats: Record<"all" | CatId, string>;
  goalsTitle: string;
  goalsNote: string;
  goals: readonly string[];
  goalsNone: string;
  goalsResult: string;
  matches: string;
  shown: string;
  seeDetails: string;
  category: string;
  close: string;
  /** The FAQ risk wording, word for word. */
  risk: string;
  riskRates: string;
  riskShort: string;
};
// Which products each goal highlights (indices into the six products, from the design preview).
const GOAL_MAP: number[][] = [[0, 1, 5], [2, 3, 4], [5]];

function Icon({ d }: { d: string }) {
  return (
    <span aria-hidden className="grid h-14 w-14 shrink-0 place-items-center rounded-[18px]" style={{ background: "radial-gradient(circle at 35% 25%, #FFF3C4, #E8C45A 55%, #8A6414)", boxShadow: "inset 0 -6px 10px rgba(0,0,0,.25)" }}>
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#3a2a08" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d={d} />
      </svg>
    </span>
  );
}

export default function ProductExplorer({ products, labels }: { products: Product[]; labels: Labels }) {
  const [cat, setCat] = useState<"all" | CatId>("all");
  const [goal, setGoal] = useState(-1);
  const [open, setOpen] = useState<number | null>(null);
  const grid = useRef<HTMLUListElement>(null);
  const flip = useRef<typeof Flip | null>(null);
  const pending = useRef<Flip.FlipState | null>(null);
  const uid = useId();
  const titleId = `${uid}-drawer-title`;

  useEffect(() => {
    void loadPlugin("flip").then((f) => (flip.current = f as typeof Flip));
  }, []);

  const changeCat = (id: string) => {
    const F = flip.current;
    if (F && grid.current && !prefersReducedMotion()) pending.current = F.getState(grid.current.querySelectorAll("[data-flip]"));
    setCat(id as "all" | CatId);
  };
  useLayoutEffect(() => {
    const state = pending.current;
    const F = flip.current;
    if (!state || !F) return;
    pending.current = null;
    F.from(state, {
      duration: 0.55,
      ease: "power3.out",
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(1.6)" }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.85, duration: 0.25 }),
    });
  }, [cat]);

  const visible = products.filter((p) => cat === "all" || p.cat === cat);
  const matched = goal >= 0 ? GOAL_MAP[goal] : [];
  const active = open !== null ? products[open] : null;
  const tabs = (["all", "stocks", "fixed", "savings", "managed"] as const).map((id) => ({ id, label: labels.cats[id] }));

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <Tabs tabs={tabs} value={cat} onChange={changeCat} label={labels.filterLabel} />
        <div className="glass rounded-[var(--r-sm)] p-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h3 className="font-satoshi text-base font-bold">{labels.goalsTitle}</h3>
            <DemoBadge label={labels.goalsNote} />
          </div>
          <div role="group" aria-label={labels.goalsTitle} className="mt-3 flex flex-wrap gap-2">
            {labels.goals.map((g, i) => (
              <button
                key={g}
                type="button"
                aria-pressed={goal === i}
                onClick={() => setGoal(goal === i ? -1 : i)}
                className={`min-h-11 rounded-full border px-4 text-sm font-semibold transition-colors ${goal === i ? "border-[var(--gold-1)] bg-[var(--gold-0)] text-[#1a1405]" : "border-[var(--glass-border)] text-[var(--ink)] hover:border-[var(--gold-1)]"}`}
              >
                {g}
              </button>
            ))}
          </div>
          <p aria-live="polite" className="mt-3 text-sm text-[rgba(var(--fg-rgb),.8)]">
            {goal < 0 ? labels.goalsNone : labels.goalsResult.replace("{items}", matched.map((i) => products[i].title).join(", "))}
          </p>
        </div>
      </div>
      <p role="status" className="sr-only">{labels.shown.replace("{n}", String(visible.length))}</p>

      <ul ref={grid} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p, i) => {
          const shown = cat === "all" || p.cat === cat;
          const isMatch = matched.includes(i);
          return (
            <li key={p.id} data-flip data-flip-id={p.id} className={shown ? "" : "hidden"}>
              <TiltCard
                as="button"
                aria-haspopup="dialog"
                onClick={() => setOpen(i)}
                className={`flex h-full min-h-[230px] w-full flex-col gap-3 p-6 text-left text-[var(--ink)] ${isMatch ? "!border-[var(--gold-1)] shadow-[0_0_0_2px_var(--gold-1)]" : ""}`}
              >
                <span className="relative flex items-start justify-between gap-3">
                  <Icon d={p.icon} />
                  {isMatch && <span className="rounded-full bg-[var(--gold-0)] px-3 py-1 text-xs font-bold text-[#1a1405]">{labels.matches}</span>}
                </span>
                <span className="relative font-satoshi text-xl font-bold">{p.title}</span>
                <span className="relative text-[15px] text-[rgba(var(--fg-rgb),.85)]">{p.body}</span>
                {p.hasRate && <span className="relative text-xs text-[rgba(var(--fg-rgb),.75)]">{labels.riskShort}</span>}
                <span className="relative mt-auto flex items-center justify-between gap-2 pt-2 text-xs font-bold tracking-wider text-[var(--gold-text)] uppercase">
                  {labels.cats[p.cat]}
                  <span className="normal-case tracking-normal">{labels.seeDetails} →</span>
                </span>
              </TiltCard>
            </li>
          );
        })}
      </ul>

      <div className="glass rounded-[var(--r-sm)] p-4 text-sm text-[rgba(var(--fg-rgb),.85)]">
        <p>{labels.risk}</p>
        <p className="mt-2">{labels.riskRates}</p>
      </div>

      <Drawer open={open !== null} onClose={() => setOpen(null)} labelledBy={titleId} closeLabel={labels.close}>
        {active && (
          <>
            <Icon d={active.icon} />
            <div className="space-y-2">
              <p className="text-xs font-bold tracking-wider text-[var(--gold-text)] uppercase">
                {labels.category}: {labels.cats[active.cat]}
              </p>
              <h2 id={titleId} className="font-satoshi text-3xl font-extrabold">{active.title}</h2>
              <p className="text-lg text-[rgba(var(--fg-rgb),.9)]">{active.body}</p>
            </div>
            <AppDownloadButton placement="products" className="btn-gold justify-center self-start">
              {labels.startLabel}
            </AppDownloadButton>
            <div className="glass mt-auto space-y-2 rounded-[var(--r-sm)] p-4 text-sm text-[rgba(var(--fg-rgb),.9)]">
              <p>{labels.risk}</p>
              {active.hasRate && <p>{labels.riskRates}</p>}
            </div>
          </>
        )}
      </Drawer>
    </div>
  );
}
