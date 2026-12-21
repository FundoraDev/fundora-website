"use client";
import { useEffect, useRef, useState } from "react";
import { useFundoraStore } from "@/lib/store/fundora-store";
import CoinMedallion from "../system/CoinMedallion";
import type { MotionCopy } from "@/i18n/motion/en";

/** The Fundora coin guide: hops in, speaks the current chapter's line, cheers on
 *  demo actions, shrugs when demo money runs out, and can be hidden. */
export default function Guide({ copy }: { copy: MotionCopy["chrome"] }) {
  const { guideVisible, setGuideVisible, guideLine, mood, moodTick } = useFundoraStore();
  // null = default: open on desktop, collapsed to a tap-to-expand tip on mobile.
  const [tip, setTip] = useState<boolean | null>(null);
  const coin = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = coin.current;
    if (!el || moodTick === 0) return;
    const cls = mood === "shrug" ? "fx-shrug" : "fx-cheer";
    el.classList.remove("fx-shrug", "fx-cheer");
    void el.offsetWidth; // restart the animation
    el.classList.add(cls);
    const t = setTimeout(() => el.classList.remove(cls), 2000);
    return () => clearTimeout(t);
  }, [mood, moodTick]);

  if (!guideVisible) {
    return (
      <button type="button" onClick={() => setGuideVisible(true)} aria-label={copy.showGuide} className="fx fixed bottom-[8.5rem] left-4 z-[60] md:bottom-[11.5rem] md:left-6">
        <CoinMedallion size={40} />
      </button>
    );
  }
  const line = guideLine ?? copy.guideDefault;
  return (
    <div className="fx pointer-events-none fixed bottom-[8.5rem] left-4 z-[59] flex max-w-[min(340px,calc(100vw-2rem))] items-end gap-2 md:bottom-[11.5rem] md:left-6">
      <button type="button" onClick={() => setTip((t) => !(t ?? window.matchMedia("(min-width: 768px)").matches))} aria-expanded={tip ?? undefined} className="pointer-events-auto fx-hop" aria-label={line}>
        <span ref={coin} className="inline-block fx-coin-sway">
          <CoinMedallion size={56} />
        </span>
      </button>
      {tip !== false && (
        <div role="status" aria-live="polite" className={`glass pointer-events-auto relative mb-3 ${tip === null ? "max-md:hidden" : ""} rounded-2xl px-3.5 py-2.5 text-sm text-[var(--ink)]`}>
          <p key={line} className="fx-pop">{line}</p>
          <button type="button" onClick={() => setGuideVisible(false)} className="mt-1 text-[11px] font-semibold text-[var(--gold-text)] underline">
            {copy.hideGuide}
          </button>
        </div>
      )}
    </div>
  );
}
