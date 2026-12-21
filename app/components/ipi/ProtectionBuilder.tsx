"use client";
import ThemedImage from "@/app/components/system/ThemedImage";
import Link from "next/link";
import { useState } from "react";
import DemoBadge from "@/app/components/system/DemoBadge";

type Labels = { covers: readonly string[]; tags: readonly string[]; eyebrow: string; meter: string; meterAll: string; meterLabel: string; explore: string; note: string; illustration: string };

const ICONS = [
  // family
  "M8 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z M16.5 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4z M3.5 20v-3.5A4.5 4.5 0 0 1 8 12a4.5 4.5 0 0 1 4.5 4.5V20 M14.5 20v-3a3.5 3.5 0 0 1 3.5-3.5 3.5 3.5 0 0 1 3 3.5v3",
  // income
  "M3 7h18v10H3z M12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z M6.5 10v4 M17.5 10v4",
  // assets
  "M3 11l9-7 9 7 M5 10v10h14V10 M10 20v-5h4v5",
];
const POS = ["left-1/2 top-[2%] -translate-x-1/2", "right-[0%] bottom-[10%]", "left-[0%] bottom-[10%]"];

export default function ProtectionBuilder({ labels, heading, exploreHref }: { labels: Labels; heading: string; exploreHref: string }) {
  const [on, setOn] = useState<boolean[]>([false, false, false]);
  const n = on.filter(Boolean).length;
  const msg = n === 3 ? labels.meterAll : labels.meter.replace("{n}", String(n));
  return (
    <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <div className="ipi-builder-stage mx-auto" role="img" aria-label={labels.illustration}>
        <svg viewBox="0 0 400 400" aria-hidden className="absolute inset-0 h-full w-full">
          {[[112, 3, "4 10"], [146, 5, "40 18"], [182, 3, "2 8"]].map(([r, w, da], i) => (
            <circle key={i} cx="200" cy="200" r={r as number} fill="none" stroke={on[i] ? "var(--gold-1)" : "rgba(var(--fg-rgb),.35)"} strokeWidth={on[i] ? (w as number) + 3 : (w as number)} strokeDasharray={da as string} className="ipi-spin" style={{ transition: "stroke-width .6s, stroke .6s" }} />
          ))}
        </svg>
        <span className="absolute inset-[27%] overflow-hidden rounded-[28%] shadow-[0_30px_60px_-20px_rgba(0,0,0,.6)] fx-art-fx" style={{ "--b": 0.55 + n * 0.15, "--s": 0.5 + n * 0.25, transition: "filter .7s" } as React.CSSProperties}>
          <ThemedImage src="/images/fx-protect-gold.avif" alt="" fill sizes="240px" className="object-cover" />
        </span>
        {labels.tags.map((tag, i) => (
          <span key={tag} aria-hidden className={`ipi-orbit absolute ${POS[i]} ${on[i] ? "ipi-orbit-on" : ""}`}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={ICONS[i]} /></svg>
            {tag}
          </span>
        ))}
      </div>

      <div className="glass flex flex-col gap-3 rounded-[var(--r)] p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <DemoBadge label={labels.eyebrow} />
        </div>
        <h2 className="font-satoshi text-2xl font-extrabold text-balance sm:text-3xl">{heading}</h2>
        <div className="flex items-center gap-4 py-2" role="status" aria-label={labels.meterLabel}>
          <span className="ipi-meter" style={{ "--p": n / 3 } as React.CSSProperties} aria-hidden />
          <b className="text-lg">{msg}</b>
        </div>
        {labels.covers.map((c, i) => (
          <button
            key={c}
            type="button"
            role="switch"
            aria-checked={on[i]}
            onClick={() => setOn((cur) => cur.map((v, j) => (j === i ? !v : v)))}
            className={`flex min-h-16 items-center justify-between gap-4 rounded-[var(--r-sm)] border px-4 py-3 text-left font-semibold transition-colors ${on[i] ? "border-[var(--gold-1)] bg-[rgba(227,194,94,.14)]" : "border-[var(--glass-border)] bg-[rgba(var(--fg-rgb),.04)] hover:border-[var(--gold-1)]"}`}
          >
            <span className="min-w-0 text-base">{c}</span>
            <span aria-hidden className="relative h-7 w-12 shrink-0 rounded-full transition-colors" style={{ background: on[i] ? "#E3B84A" : "rgba(var(--fg-rgb),.22)" }}>
              <i className="absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-[left] duration-300" style={{ left: on[i] ? 24 : 4 }} />
            </span>
          </button>
        ))}
        <Link href={exploreHref} className="btn-gold mt-2 justify-center self-start">
          {labels.explore} <span aria-hidden>→</span>
        </Link>
        <p className="text-xs text-[rgba(var(--fg-rgb),.75)]">{labels.note}</p>
      </div>
    </div>
  );
}
