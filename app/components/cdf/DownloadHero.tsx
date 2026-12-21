"use client";
import { useId, useLayoutEffect, useRef, useState } from "react";
import { COVERS, useFundoraStore } from "@/lib/store/fundora-store";
import CountUp from "../system/CountUp";
import DemoBadge from "../system/DemoBadge";
import SplitReveal from "../system/SplitReveal";

type Props = {
  lang: string;
  title: string;
  body: string;
  features: string[];
  featuresLabel: string;
  phoneLabel: string;
  caption: string;
  screenTitles: string[];
  balance: string;
  coversLabel: string;
  coverNames: Record<string, string>;
  demo: { cash: string; invested: string; protected: string; legacy: string };
};

/** Hero with a dark phone mock showing the demo wallet. The three feature lines are tabs that slide the phone screen. */
export default function DownloadHero(p: Props) {
  const [i, setI] = useState(0);
  const uid = useId();
  const cash = useFundoraStore((s) => s.cash);
  const invested = useFundoraStore((s) => s.invested);
  const covers = useFundoraStore((s) => s.covers);
  const legacy = useFundoraStore((s) => s.legacy);
  const list = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const place = () => {
      const el = list.current?.querySelector<HTMLElement>(`[data-i="${i}"]`);
      if (el && bar.current) {
        bar.current.style.top = `${el.offsetTop}px`;
        bar.current.style.height = `${el.offsetHeight}px`;
      }
    };
    place();
    const ro = new ResizeObserver(place);
    if (list.current) ro.observe(list.current);
    return () => ro.disconnect();
  }, [i]);

  const onKey = (e: React.KeyboardEvent) => {
    const n = e.key === "ArrowDown" || e.key === "ArrowRight" ? i + 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? p.features.length - 1 : null;
    if (n === null) return;
    e.preventDefault();
    const next = (n + p.features.length) % p.features.length;
    setI(next);
    list.current?.querySelector<HTMLElement>(`[data-i="${next}"]`)?.focus();
  };

  return (
    <section className="fx relative isolate overflow-hidden text-[var(--ink)]">
      <div className="fx-wrap grid items-center gap-12 py-24 lg:min-h-[760px] lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div className="space-y-6">
          <h1 className="font-satoshi text-[36px] leading-[1.08] font-extrabold text-balance sm:text-5xl lg:text-[60px]">
            <SplitReveal text={p.title} />
          </h1>
          <p className="cdf-muted max-w-xl text-lg text-pretty lg:text-xl">{p.body}</p>
          <div ref={list} role="tablist" aria-orientation="vertical" aria-label={p.featuresLabel} onKeyDown={onKey} className="cdf-vtabs pt-2">
            <span ref={bar} aria-hidden className="cdf-vbar" />
            {p.features.map((f, k) => (
              <button
                key={f}
                id={`${uid}-t${k}`}
                data-i={k}
                role="tab"
                type="button"
                aria-selected={i === k}
                aria-controls={`${uid}-screen`}
                tabIndex={i === k ? 0 : -1}
                onClick={() => setI(k)}
                className="cdf-vtab"
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col items-center gap-4">
          <div role="group" aria-label={p.phoneLabel} className="cdf-phone">
            <div className="cdf-phone-screen" id={`${uid}-screen`} role="tabpanel" aria-labelledby={`${uid}-t${i}`}>
              <span aria-hidden className="cdf-phone-notch" />
              <div className="cdf-phone-track" style={{ transform: `translateX(-${i * 100}%)` }}>
                {p.features.map((f, k) => (
                  <div key={f} className="cdf-phone-slide" aria-hidden={i !== k}>
                    <div className="text-xs font-semibold tracking-wide text-[#feef9c] uppercase">{p.screenTitles[k]}</div>
                    <div className="text-[13px] text-white/75">{p.balance}</div>
                    <CountUp value={cash} locale={p.lang} className="font-satoshi text-[30px] font-extrabold" />
                    {k === 0 && (
                      <>
                        <div className="cdf-phone-row"><span>{p.demo.invested}</span><b><CountUp value={invested} locale={p.lang} /></b></div>
                        <div className="cdf-phone-row"><span>{f}</span></div>
                      </>
                    )}
                    {k === 1 && (
                      <>
                        <div className="cdf-phone-row"><span>{p.coversLabel}</span><b>{covers.length}/{COVERS.length}</b></div>
                        {COVERS.map((c) => (
                          <div key={c} className="cdf-phone-row"><span>{p.coverNames[c]}</span><b>{covers.includes(c) ? "✓" : "–"}</b></div>
                        ))}
                      </>
                    )}
                    {k === 2 && (
                      <>
                        <div className="cdf-phone-row"><span>{p.demo.invested}</span><b><CountUp value={invested} locale={p.lang} /></b></div>
                        <div className="cdf-phone-row"><span>{p.demo.protected}</span><b>{covers.length}/{COVERS.length}</b></div>
                        <div className="cdf-phone-row"><span>{p.demo.legacy}</span><b><CountUp value={legacy} locale={p.lang} /></b></div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
          <DemoBadge label={p.caption} />
        </div>
      </div>
    </section>
  );
}
