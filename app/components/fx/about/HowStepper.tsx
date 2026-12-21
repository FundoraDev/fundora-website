"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useInView } from "@/lib/motion/use-in-view";
import SplitReveal from "@/app/components/system/SplitReveal";
import Rise from "../Rise";

// Where the photo pans and how far it zooms for each principle.
const PAN = ["30% 20%", "62% 40%", "40% 72%", "72% 88%"];

type Props = {
  title: string;
  eyebrow: string;
  subtitle: string;
  alt: string;
  principles: readonly { title: string; body: string }[];
  copy: { stepsLabel: string; stepOf: string; prev: string; next: string; playAll: string; pause: string };
};

/** The four advisory principles as a stepper: Next/Previous, "Play all four" with
 *  auto-advance, and a photo that pans with each step. */
export default function HowStepper({ title, eyebrow, subtitle, alt, principles, copy }: Props) {
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(false);
  const [ref, inView] = useInView<HTMLDivElement>();
  const timer = useRef<number | undefined>(undefined);
  const count = principles.length;
  const go = (i: number) => setStep(((i % count) + count) % count);
  const manual = (i: number) => {
    setAuto(false);
    go(i);
  };

  useEffect(() => {
    if (!auto || !inView) return;
    timer.current = window.setInterval(() => setStep((s) => (s + 1) % count), 2600);
    return () => window.clearInterval(timer.current);
  }, [auto, inView, count]);

  const onKey = (e: React.KeyboardEvent) => {
    const k = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!k) return;
    e.preventDefault();
    const next = (step + k + count) % count;
    manual(next);
    (e.currentTarget.querySelectorAll("[data-step]")[next] as HTMLElement | undefined)?.focus();
  };

  return (
    <div className="fx-wrap">
      <Rise>
        <span className="ap-eyebrow">{title}</span>
      </Rise>
      <h2 className="ap-h2 mt-2.5">
        <SplitReveal text={eyebrow} />
      </h2>
      <p className="ap-lead mt-4">{subtitle}</p>
      <div ref={ref} className="mt-9 flex flex-wrap items-stretch gap-x-10 gap-y-8">
        <div className="ap-hww-img min-w-0 flex-[1_1_360px]">
          <Image
            src="/images/fx-about-hww-gold.avif"
            alt={alt}
            fill
            sizes="(min-width: 1024px) 560px, 100vw"
            className="object-cover"
            style={{ objectPosition: PAN[step], transform: `scale(${1.04 + step * 0.03})` }}
          />
          <div aria-hidden className="absolute inset-0" style={{ background: "linear-gradient(0deg, rgba(7,6,10,.88), rgba(7,6,10,0) 55%)" }} />
          <p key={step} className="fx-tab-panel absolute inset-x-6 bottom-5 font-satoshi text-[26px] leading-tight font-extrabold text-white">
            {principles[step].title}
          </p>
        </div>
        <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-3">
          <ol aria-label={copy.stepsLabel} onKeyDown={onKey} className="flex flex-col gap-3">
            {principles.map((p, i) => (
              <li key={p.title}>
                <button
                  type="button"
                  data-step
                  aria-current={step === i ? "true" : undefined}
                  aria-label={undefined}
                  tabIndex={step === i ? 0 : -1}
                  onClick={() => manual(i)}
                  className="ap-choice glass flex items-start gap-4 p-5"
                >
                  <span className="ap-num !h-10 !w-10 text-base" aria-hidden>{i + 1}</span>
                  <span className="min-w-0">
                    <b className="block font-satoshi text-xl">{p.title}</b>
                    <span className="mt-1 block text-[15px] text-[rgba(var(--fg-rgb),.8)]">{p.body}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <div className="mt-1 flex flex-wrap items-center gap-2.5">
            <button type="button" aria-label={copy.prev} onClick={() => manual(step - 1)} className="ap-ghost glass !h-12 !w-12 !p-0 text-lg">
              <span aria-hidden>←</span>
            </button>
            <button type="button" aria-label={copy.next} onClick={() => manual(step + 1)} className="ap-ghost glass !h-12 !w-12 !p-0 text-lg">
              <span aria-hidden>→</span>
            </button>
            <button type="button" aria-pressed={auto} onClick={() => setAuto((a) => !a)} className="ap-ghost glass min-h-12">
              {auto ? copy.pause : copy.playAll}
            </button>
            <span className="sr-only" aria-live="polite">{copy.stepOf.replace("{n}", String(step + 1))}: {principles[step].title}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
