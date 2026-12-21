"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import SplitReveal from "@/app/components/system/SplitReveal";
import Rise from "../Rise";

const POS: [number, number][] = [
  [50, 14],
  [86, 50],
  [50, 86],
  [14, 50],
];

type Props = {
  title: string;
  intro: string;
  alt: string;
  areas: readonly string[];
  copy: { wheelLabel: string; areaOf: string; hint: string; todo: string };
};

/** The FACAP wealth framework as a wheel: the four areas named in the page copy around the
 *  facap2 medallion. Tapping an area rotates it to the top and shows its card. */
export default function FacapWheel({ title, intro, alt, areas, copy }: Props) {
  const [sel, setSel] = useState(0);
  const [rot, setRot] = useState(0);
  const [bump, setBump] = useState(0);
  const group = useRef<HTMLDivElement>(null);
  const n = areas.length;

  const pick = (i: number, focus = false) => {
    const delta = ((i - sel + n + 2) % n) - 2; // shortest way round
    setRot((r) => r - delta * (360 / n));
    setSel(i);
    setBump((b) => b + 1);
    if (focus) (group.current?.querySelectorAll("button")[i] as HTMLElement | undefined)?.focus();
  };
  const onKey = (e: React.KeyboardEvent) => {
    const k = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!k) return;
    e.preventDefault();
    pick((sel + k + n) % n, true);
  };

  return (
    <div className="fx-wrap">
      <Rise>
        <h2 className="ap-h2">
          <SplitReveal text={title} />
        </h2>
      </Rise>
      <p className="ap-lead mt-4 max-w-3xl">{intro}</p>
      {/* 96px of clear space so the top node can never touch the intro text. */}
      <div data-wheel-block className="mt-28 flex flex-wrap items-center gap-x-10 gap-y-10">
        <div className="flex min-w-0 flex-[1_1_380px] justify-center">
          <div className="ap-wheel">
            <div aria-hidden className="ap-wheel-ring" />
            <div ref={group} role="group" aria-label={copy.wheelLabel} onKeyDown={onKey} className="ap-wheel-rot" style={{ transform: `rotate(${rot}deg)`, transition: "transform 1s cubic-bezier(.3,1.3,.5,1)" }}>
              {areas.map((a, i) => (
                <button
                  key={a}
                  type="button"
                  aria-pressed={sel === i}
                  onClick={() => pick(i)}
                  className="ap-node"
                  style={{ left: `${POS[i][0]}%`, top: `${POS[i][1]}%`, width: "26%", height: "26%", margin: "-13% 0 0 -13%", transform: `rotate(${-rot}deg) scale(${sel === i ? 1.1 : 0.94})`, transition: "transform 1s cubic-bezier(.3,1.3,.5,1), background-color .3s, color .3s, border-color .3s, box-shadow .3s" }}
                >
                  <span className="text-balance">{a}</span>
                </button>
              ))}
            </div>
            <div className="ap-hub">
              <Image src="/images/facap2.avif" alt={alt} fill sizes="160px" className="object-cover" />
            </div>
          </div>
        </div>
        <div key={bump} aria-live="polite" className="glass fx-tab-panel min-w-0 flex-[1_1_380px] rounded-[28px] p-7 sm:p-8">
          <span className="ap-eyebrow">{copy.areaOf.replace("{n}", String(sel + 1))}</span>
          <h3 className="mt-2 font-satoshi text-[28px] font-extrabold sm:text-[32px]">{areas[sel]}</h3>
          <p className="mt-3 text-[rgba(var(--fg-rgb),.8)]">{copy.hint}</p>
          {/* TODO(content): marketing to supply the detail text for each FACAP framework area. */}
          <p data-todo="content" className="mt-2.5 text-xs text-[rgba(var(--fg-rgb),.62)]">{copy.todo}</p>
        </div>
      </div>
    </div>
  );
}
