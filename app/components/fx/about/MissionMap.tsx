"use client";
import Image from "next/image";
import { useState } from "react";
import { useInView } from "@/lib/motion/use-in-view";
import SplitReveal from "@/app/components/system/SplitReveal";
import Rise from "../Rise";

// Where each pillar's pulse lands on the map (share of the image width and height).
const PINS: [string, string][] = [
  ["38%", "42%"],
  ["74%", "34%"],
  ["55%", "62%"],
  ["52%", "84%"],
];

type Props = { eyebrow: string; title: string; subtitle: string; pillars: readonly string[]; copy: { pillarsLabel: string; pillarOf: string } };

/** The Africa map with a gold dot pattern sweeping across it. Four selectable mission
 *  pillars each light a region pulse on the map and show their line beneath it. */
export default function MissionMap({ eyebrow, title, subtitle, pillars, copy }: Props) {
  const [sel, setSel] = useState(0);
  const [ref, inView] = useInView<HTMLDivElement>();
  return (
    <div className="fx-wrap">
      <div className="flex flex-wrap items-center gap-x-14 gap-y-12">
        <div className="min-w-0 flex-[1_1_440px]">
          <Rise>
            <span className="ap-eyebrow">{eyebrow}</span>
          </Rise>
          <h2 className="ap-h2 mt-2.5">
            <SplitReveal text={title} />
          </h2>
          <p className="ap-lead mt-4">{subtitle}</p>
          <ul aria-label={copy.pillarsLabel} className="mt-5 flex flex-col gap-2.5">
            {pillars.map((p, i) => (
              <li key={p}>
                <button
                  type="button"
                  aria-pressed={sel === i}
                  aria-label={undefined}
                  onClick={() => setSel(i)}
                  className="ap-choice glass flex min-h-14 items-center gap-3.5 px-[18px] py-3 text-base font-bold sm:text-[17px]"
                >
                  <span className="ap-num" aria-hidden>{i + 1}</span>
                  <span className="min-w-0 text-balance">{p}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="min-w-0 flex-[1_1_380px]">
          <div ref={ref} className={`ap-map ${inView ? "" : "fx-paused"}`}>
            <Image src="/images/our-mission-africa.avif" alt="" aria-hidden fill sizes="(min-width: 768px) 480px, 90vw" className="object-contain" />
            <div aria-hidden className="ap-map-dots" />
            <div aria-hidden className="ap-map-sweep" />
            {PINS.map(([x, y], i) => (
              <span key={i} aria-hidden className="ap-pin" data-on={sel === i} style={{ left: x, top: y }} />
            ))}
          </div>
          <p aria-live="polite" className="glass fx-tab-panel mx-auto mt-6 max-w-[480px] rounded-[18px] px-[18px] py-3.5 text-center text-[15px] font-bold" key={sel}>
            <span className="sr-only">{copy.pillarOf.replace("{n}", String(sel + 1))}: </span>
            {pillars[sel]}
          </p>
        </div>
      </div>
    </div>
  );
}
