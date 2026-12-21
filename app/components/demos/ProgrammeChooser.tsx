"use client";
import { useId, useState } from "react";

export type ChooserProgramme = {
  id: string;
  name: string;
  /** One-line description. */
  desc: string;
  items: string[];
  cta: string;
  href: string;
  external?: boolean;
  /** Screen-reader text for an external link. */
  newTabSr?: string;
};
export type ChooserChoice = { programmeId: string; label: string };

/** "How to choose" selector across the programmes. Picking a choice marks the matching
 *  programme card (gold border, lift and fill; the others stay fully readable) and calls
 *  `onChoose` so a page can scroll to the programme's own row. Cards carry
 *  id="programme-<id>" so pages can link to them. */
export default function ProgrammeChooser({
  heading,
  choices,
  programmes,
  onChoose,
  selectedLabel,
  className = "",
}: {
  heading: string;
  choices: ChooserChoice[];
  programmes: ChooserProgramme[];
  onChoose?: (programmeId: string) => void;
  /** Screen-reader/visible label for the highlighted card (for example "Your pick"). */
  selectedLabel?: string;
  className?: string;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const status = useId();
  const pickedName = programmes.find((p) => p.id === picked)?.name;
  return (
    <div className={className}>
      <div role="group" aria-labelledby={`${status}-h`} className="flex flex-wrap items-center gap-2.5">
        <b id={`${status}-h`} className="font-satoshi mr-1.5 text-lg">{heading}</b>
        {choices.map((c) => {
          const on = picked === c.programmeId;
          return (
            <button
              key={c.programmeId}
              type="button"
              aria-pressed={on}
              onClick={() => {
                setPicked(c.programmeId);
                onChoose?.(c.programmeId);
              }}
              className={`min-h-11 rounded-full border px-4 text-sm font-semibold transition-[background-color,color,transform] duration-300 active:scale-95 ${on ? "border-[#FEEF9C] bg-[#FEEF9C] text-[#0A0A0A]" : "border-[rgba(var(--fg-rgb),.25)] bg-[rgba(var(--fg-rgb),.04)] text-[var(--ink)] hover:border-[var(--gold-text)]"}`}
            >
              {c.label}
            </button>
          );
        })}
      </div>
      <p role="status" aria-live="polite" className="sr-only">{pickedName ? `${selectedLabel ?? ""} ${pickedName}`.trim() : ""}</p>
      <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {programmes.map((p) => {
          const on = picked === p.id;
          return (
            <article
              key={p.id}
              id={`programme-${p.id}`}
              data-selected={on || undefined}
              className={`glass relative flex min-h-[300px] scroll-mt-28 flex-col gap-2.5 overflow-hidden rounded-[24px] p-7 transition-[transform,border-color,box-shadow,background-color] duration-500 [transition-timing-function:var(--pop)] ${on ? "-translate-y-2 border-[rgba(254,239,156,.8)] bg-[rgba(254,239,156,.12)] shadow-[0_30px_60px_-24px_rgba(227,194,94,.5)]" : ""}`}
            >
              {on && selectedLabel && <span className="text-xs font-bold tracking-[.12em] text-[var(--gold-text)] uppercase">{selectedLabel}</span>}
              <h3 className="font-satoshi text-2xl font-extrabold">{p.name}</h3>
              <p className="text-[rgba(var(--fg-rgb),.82)]">{p.desc}</p>
              <ul className="mt-1 flex flex-col gap-1.5 text-sm text-[rgba(var(--fg-rgb),.8)]">
                {p.items.map((it) => (
                  <li key={it} className="flex gap-2">
                    <span aria-hidden className="text-[var(--gold-text)]">•</span>
                    {it}
                  </li>
                ))}
              </ul>
              <a
                href={p.href}
                {...(p.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="mt-auto inline-flex min-h-11 items-center gap-1 pt-3 font-bold text-[var(--gold-text)] hover:underline"
              >
                {p.cta} <span aria-hidden>→</span>
                {p.external && p.newTabSr && <span className="sr-only"> ({p.newTabSr})</span>}
              </a>
            </article>
          );
        })}
      </div>
    </div>
  );
}
