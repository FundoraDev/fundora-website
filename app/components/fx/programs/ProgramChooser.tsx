"use client";
import { useState } from "react";
import SplitReveal from "@/app/components/system/SplitReveal";
import Rise from "../Rise";
import { pickProgram, scrollToProgram, type ProgramId } from "./pick";

// TODO(integration): a local stand-in. The Home phase owns app/components/demos/ProgrammeChooser.tsx;
// swap to it when both branches are merged. This one is built from the same dictionary choices.
const ORDER: ProgramId[] = ["consultation", "facap", "pwa", "business"];

type Props = {
  eyebrow: string;
  title: string;
  subtitle: string;
  choices: readonly string[]; // dictionary lines with **bold** program names
  copy: { idle: string; highlighted: string; facap: string };
};

function bold(text: string) {
  return text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));
}

/** "How to Choose the Right Program": pick a situation; the matching program row is
 *  highlighted above and the page scrolls to it. */
export default function ProgramChooser({ eyebrow, title, subtitle, choices, copy }: Props) {
  const [sel, setSel] = useState(-1);
  const choose = (i: number) => {
    setSel(i);
    pickProgram(ORDER[i]);
    scrollToProgram(ORDER[i]);
  };
  return (
    <div className="mx-auto max-w-[1100px] px-5">
      <div className="glass rounded-[32px] p-7 text-center sm:p-10">
        <Rise>
          <h2 className="ap-h2 !text-[clamp(26px,4vw,40px)]">
            <SplitReveal text={eyebrow} />
          </h2>
        </Rise>
        <p className="mt-4 font-satoshi text-2xl font-extrabold">{title}</p>
        <p className="ap-lead mt-1.5">{subtitle}</p>
        <ul className="mt-6 grid grid-cols-1 gap-3 text-left sm:grid-cols-2">
          {choices.map((c, i) => (
            <li key={c}>
              <button type="button" aria-pressed={sel === i} onClick={() => choose(i)} className="ap-choice glass flex h-full items-center gap-3.5 px-5 py-4 text-base font-medium">
                <span className="ap-num" aria-hidden>{i + 1}</span>
                <span className="min-w-0">{bold(c)}</span>
              </button>
            </li>
          ))}
        </ul>
        <p key={sel} aria-live="polite" className="fx-tab-panel mt-6 text-lg font-bold">
          {sel < 0 ? copy.idle : ORDER[sel] === "facap" ? copy.facap : copy.highlighted}
        </p>
      </div>
    </div>
  );
}
