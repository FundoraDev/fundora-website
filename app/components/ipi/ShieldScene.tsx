"use client";
import ThemedImage from "@/app/components/system/ThemedImage";
import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/motion/gsap";
import { canPin } from "@/lib/motion/pin-guard";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";

type Labels = { label: string; layers: readonly string[]; status: string; imageAlt: string };

/** The shield assembles in layers. Flat by default: the layers build once when the scene scrolls
 *  into view. Where pinning is allowed (canPin) the scene holds for a short scroll and scroll
 *  progress builds the layers. Tapping a layer button toggles it either way. */
export default function ShieldScene({ text, labels }: { text: string; labels: Labels }) {
  const root = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const [on, setOn] = useState<boolean[]>([false, false, false]);
  const n = on.filter(Boolean).length;

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      if (prefersReducedMotion()) {
        setOn([true, true, true]);
        return;
      }
      const set = (count: number) => {
        if (touched.current) return;
        setOn((cur) => (cur.filter(Boolean).length === count ? cur : cur.map((_, i) => i < count)));
      };
      if (canPin()) {
        ScrollTrigger.create({
          trigger: el,
          start: "center center",
          end: "+=720",
          pin: true,
          scrub: true,
          onUpdate: (self) => set(Math.min(3, Math.floor(self.progress * 3.4))),
        });
      } else {
        ScrollTrigger.create({
          trigger: el,
          start: "top 70%",
          once: true,
          onEnter: () => {
            [0, 1, 2].forEach((i) => gsap.delayedCall(0.35 + i * 0.55, () => set(i + 1)));
          },
        });
      }
    },
    { scope: root },
  );

  const toggle = (i: number) => {
    touched.current = true;
    setOn((cur) => cur.map((v, j) => (j === i ? !v : v)));
  };

  return (
    <div ref={root} className="mx-auto grid max-w-[1000px] items-center gap-10 md:grid-cols-[1fr_minmax(0,420px)]">
      <div className="space-y-6 text-center md:text-left">
        <p className="font-satoshi text-[26px] leading-[1.25] font-extrabold text-balance sm:text-4xl lg:text-[44px]">{text}</p>
        <div role="group" aria-label={labels.label} className="flex flex-wrap justify-center gap-2 md:justify-start">
          {labels.layers.map((l, i) => (
            <button
              key={l}
              type="button"
              aria-pressed={on[i]}
              onClick={() => toggle(i)}
              className={`min-h-11 rounded-full border px-4 text-sm font-semibold transition-colors ${on[i] ? "border-[var(--gold-1)] bg-[var(--gold-0)] text-[#1a1405]" : "border-[var(--glass-border)] text-[var(--ink)] hover:border-[var(--gold-1)]"}`}
            >
              {l}
            </button>
          ))}
        </div>
        <p aria-live="polite" className="text-sm text-[rgba(var(--fg-rgb),.8)]">{labels.status.replace("{n}", String(n))}</p>
      </div>
      <div className="ipi-stage mx-auto" data-count={n}>
        {[0, 1, 2].map((i) => (
          <span key={i} aria-hidden className="ipi-layer" data-layer={i} data-on={on[i] || undefined} />
        ))}
        <span className="ipi-tile fx-art-fx" style={{ "--b": 0.55 + n * 0.15, "--s": 0.5 + n * 0.25 } as React.CSSProperties}>
          <ThemedImage src="/images/fx-protect-gold.avif" alt={labels.imageAlt} fill sizes="(min-width:768px) 300px, 70vw" className="object-cover" />
        </span>
      </div>
    </div>
  );
}
