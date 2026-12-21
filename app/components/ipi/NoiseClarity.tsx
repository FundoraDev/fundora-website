"use client";
import { useState, useSyncExternalStore } from "react";

type Labels = { label: string; phrases: readonly string[]; clearOne: string; clear: string; cleared: string; hint: string };
// Where each loud phrase floats over the text on wide screens (x, y in %, drift in px when cleared).
const SPOTS: [string, string, number][] = [["2%", "-6%", -80], ["62%", "-2%", 80], ["34%", "84%", 0]];

/** The paragraph starts blurred with loud advice floating over it. Tapping each phrase (or
 *  "Clear the noise") removes it and sharpens the text. Readable without JavaScript. */
export default function NoiseClarity({ text, labels }: { text: string; labels: Labels }) {
  // false on the server and during hydration, true afterwards: no blur without JavaScript.
  const armed = useSyncExternalStore(() => () => {}, () => true, () => false);
  const [gone, setGone] = useState<boolean[]>([false, false, false]);
  const n = gone.filter(Boolean).length;
  const done = n === labels.phrases.length;
  const blur = armed ? (labels.phrases.length - n) * 2 : 0;
  return (
    <div className="mx-auto max-w-[1000px] text-center">
      <p className="mb-3 text-sm text-[rgba(var(--fg-rgb),.75)]" aria-live="polite">{done ? labels.cleared : labels.hint}</p>
      <div role="group" aria-label={labels.label} className="relative py-4 md:py-14">
        {/* One set of buttons: a wrapped row on small screens, floating over the text from md up. */}
        <ul className="mb-4 flex flex-wrap justify-center gap-2 md:mb-0 md:block">
          {labels.phrases.map((ph, i) => (
            <li key={ph} className="ipi-noise" data-gone={gone[i] || undefined} style={{ "--x": SPOTS[i][0], "--y": SPOTS[i][1], "--dx": `${SPOTS[i][2]}px` } as React.CSSProperties}>
              <button
                type="button"
                tabIndex={gone[i] ? -1 : 0}
                aria-label={labels.clearOne.replace("{phrase}", ph)}
                onClick={() => setGone((g) => g.map((v, j) => (j === i ? true : v)))}
              >
                {ph}
              </button>
            </li>
          ))}
        </ul>
        <p
          className="font-satoshi text-[22px] leading-[1.4] font-bold text-balance transition-[filter,opacity] duration-[800ms] sm:text-[28px] lg:text-[34px]"
          style={{ filter: blur ? `blur(${blur}px)` : "none" }}
        >
          {text}
        </p>
      </div>
      <button type="button" disabled={done} onClick={() => setGone([true, true, true])} className="mt-6 min-h-11 rounded-full border border-[var(--gold-2)] bg-[rgba(var(--fg-rgb),.04)] px-5 font-bold text-[var(--gold-text)] disabled:cursor-default">
        {done ? labels.cleared : labels.clear}
      </button>
    </div>
  );
}
