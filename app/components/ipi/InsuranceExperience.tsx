"use client";
import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import type { Flip } from "gsap/Flip";
import { gsap, loadPlugin, ScrollTrigger } from "@/lib/motion/gsap";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";
import { useInView } from "@/lib/motion/use-in-view";
import Chapter from "@/app/components/system/Chapter";
import SplitReveal from "@/app/components/system/SplitReveal";
import { AppDownloadButton } from "@/app/components/AppDownload";

export type Plan = { id: string; title: string; body: string };
type Labels = {
  redefineTitle: string;
  paragraphs: readonly string[];
  plansTitle: string;
  redefine: { hint: string; carLabel: string; umbrellaLabel: string; carAlt: string; umbrellaAlt: string };
  plans: { tapToExplore: string; selected: string; selectedPlan: string; choose: string };
  guide: { redefine: string; plans: string };
  book: string;
  newTab: string;
  calendly: string;
};

/** The car image is cut off at its bottom and left edges, so it sits on a road strip that hides the cut. */
function Roadbed() {
  return (
    <span aria-hidden className="absolute inset-x-0 bottom-0 z-10 h-[30px] bg-[var(--bg2)]">
      <span className="ipi-road absolute inset-x-0 top-1/2 h-1" />
    </span>
  );
}
function Motor() {
  return (
    <div className="absolute inset-0">
      <Image src="/images/fx-redefine-car-gold.avif" alt="" width={987} height={532} sizes="320px" className="ipi-drive absolute bottom-[22px] left-0 h-auto w-[80%]" />
      <Roadbed />
    </div>
  );
}
function Life() {
  return (
    <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden>
      <path className="ipi-ecg" pathLength="1" d="M0 100 H90 L110 60 L130 140 L150 40 L170 120 L185 100 H320" fill="none" stroke="var(--gold-1)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path className="ipi-beat" d="M160 66c-12-14-34-4-30 14 3 13 30 30 30 30s27-17 30-30c4-18-18-28-30-14z" fill="#E3B84A" />
    </svg>
  );
}
const ARC = "M30 150 Q160 -20 290 150";
function Travel({ playing }: { playing: boolean }) {
  const plane = useRef<SVGGElement>(null);
  const tween = useRef<gsap.core.Tween | null>(null);
  useGSAP(
    () => {
      let dead = false;
      void loadPlugin("motionPath").then(() => {
        if (dead || !plane.current) return;
        const t = gsap.to(plane.current, { motionPath: { path: "#ipi-arc", align: "#ipi-arc", alignOrigin: [0.5, 0.5], autoRotate: true }, duration: 2.8, repeat: -1, ease: "none", paused: prefersReducedMotion() });
        if (prefersReducedMotion()) t.progress(0.5);
        tween.current = t;
      });
      return () => {
        dead = true;
      };
    },
    { scope: plane },
  );
  useEffect(() => {
    if (!tween.current || prefersReducedMotion()) return;
    if (playing) tween.current.play();
    else tween.current.pause();
  }, [playing]);
  return (
    <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden>
      <path id="ipi-arc" d={ARC} fill="none" stroke="rgba(var(--fg-rgb),.55)" strokeWidth="2.5" strokeDasharray="6 8" />
      <g ref={plane}>
        <path d="M-12 0 L12 0 L4 -4 L4 -10 L0 -10 L-2 -3 L-10 -3 L-12 -8 L-15 -8 L-14 0 L-15 8 L-12 8 L-10 3 L-2 3 L0 10 L4 10 L4 4 L12 0" fill="var(--gold-1)" />
      </g>
    </svg>
  );
}
function More() {
  return (
    <div className="absolute inset-0 grid place-items-center">
      {[-18, -6, 6, 18].map((r, i) => (
        <span key={r} className="ipi-fan absolute h-[70px] w-[110px] rounded-[14px]" style={{ "--r": `${r}deg`, "--y": `${Math.abs(r) / 2}px`, animationDelay: `${i * 0.06}s` } as React.CSSProperties} />
      ))}
    </div>
  );
}

function PlanAnim({ index }: { index: number }) {
  const [ref, inView] = useInView<HTMLDivElement>();
  return (
    <div ref={ref} aria-hidden className={`relative h-[180px] w-full overflow-hidden rounded-[22px] bg-[rgba(var(--fg-rgb),.06)] ${inView ? "" : "fx-paused"}`}>
      {index === 0 && <Motor />}
      {index === 1 && <Life />}
      {index === 2 && <Travel playing={inView} />}
      {index === 3 && <More />}
    </div>
  );
}

export default function InsuranceExperience({ plans, labels }: { plans: Plan[]; labels: Labels }) {
  const [sel, setSel] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const carBox = useRef<HTMLButtonElement>(null);
  const umbBox = useRef<HTMLButtonElement>(null);
  const flip = useRef<typeof Flip | null>(null);
  const pending = useRef<Flip.FlipState | null>(null);
  const tl = useRef<{ car?: gsap.core.Tween; umb?: gsap.core.Tween }>({});

  useEffect(() => {
    void loadPlugin("flip").then((f) => (flip.current = f as typeof Flip));
  }, []);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !carBox.current || !umbBox.current) return;
      const car = carBox.current.querySelector("img");
      const umb = umbBox.current.querySelector("img");
      tl.current.car = gsap.fromTo(car, { xPercent: -70 }, { xPercent: 0, duration: 1.4, ease: "power3.out", paused: true });
      tl.current.umb = gsap.fromTo(umb, { scale: 0.4, rotate: -25, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 1.2, ease: "back.out(1.5)", paused: true });
      gsap.set(car, { xPercent: -70 });
      gsap.set(umb, { scale: 0.4, rotate: -25, opacity: 0 });
      ScrollTrigger.create({ trigger: carBox.current, start: "top 85%", once: true, onEnter: () => tl.current.car?.play() });
      ScrollTrigger.create({ trigger: umbBox.current, start: "top 85%", once: true, onEnter: () => tl.current.umb?.play() });
    },
    { scope: root },
  );

  const choose = (i: number) => {
    const F = flip.current;
    if (i === sel) return;
    if (F && list.current && !prefersReducedMotion()) pending.current = F.getState(list.current.querySelectorAll("[data-flip]"));
    setSel(i);
  };
  useLayoutEffect(() => {
    const state = pending.current;
    const F = flip.current;
    if (!state || !F) return;
    pending.current = null;
    F.from(state, { duration: 0.6, ease: "power3.inOut", scale: false, absolute: false });
  }, [sel]);

  const replay = (which: "car" | "umb", i: number) => {
    tl.current[which]?.restart();
    choose(i);
    // Wait a frame so the picker has settled, then bring the plan into view.
    requestAnimationFrame(() => document.getElementById("plans")?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" }));
  };

  return (
    <div ref={root}>
      <Chapter id="redefine" guideLine={labels.guide.redefine} className="fx-section">
        <div className="fx-wrap grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="space-y-5">
            <h2 className="font-satoshi text-3xl font-extrabold text-balance sm:text-4xl lg:text-5xl"><SplitReveal text={labels.redefineTitle} /></h2>
            {labels.paragraphs.map((p) => (
              <p key={p} className="text-lg text-pretty text-[rgba(var(--fg-rgb),.85)]">{p}</p>
            ))}
            <p className="text-sm font-semibold text-[var(--gold-text)]">{labels.redefine.hint}</p>
          </div>
          <div className="flex flex-col gap-5">
            <button ref={carBox} type="button" onClick={() => replay("car", 0)} aria-label={labels.redefine.carLabel} className="glass relative h-[200px] overflow-hidden rounded-[var(--r)] sm:h-[240px]">
              <Image src="/images/fx-redefine-car-gold.avif" alt={labels.redefine.carAlt} width={987} height={532} sizes="(min-width:1024px) 480px, 90vw" className="absolute bottom-[22px] left-0 h-auto w-[78%]" />
              <Roadbed />
            </button>
            <button ref={umbBox} type="button" onClick={() => replay("umb", 1)} aria-label={labels.redefine.umbrellaLabel} className="glass relative grid h-[180px] place-items-center overflow-hidden rounded-[var(--r)] sm:h-[200px]">
              <Image src="/images/redefine-umbrella.avif" alt={labels.redefine.umbrellaAlt} width={648} height={279} sizes="(min-width:1024px) 400px, 70vw" className="h-auto w-[62%]" />
            </button>
          </div>
        </div>
      </Chapter>

      <Chapter id="plans" guideLine={labels.guide.plans} className="fx-section ipi-tight scroll-mt-24">
        <div className="fx-wrap space-y-8">
          <h2 className="font-satoshi text-3xl font-extrabold text-balance sm:text-4xl lg:text-5xl">{labels.plansTitle}</h2>
          <ul ref={list} className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {plans.map((p, i) => {
              const on = i === sel;
              return (
                <li key={p.id} data-flip data-flip-id={p.id} data-selected={on || undefined} className={`ipi-plan glass rounded-[var(--r)] ${on ? "order-first sm:col-span-3" : ""}`}>
                  <div className={on ? "grid items-center gap-6 p-6 md:grid-cols-[1fr_minmax(0,340px)] md:gap-10 md:p-8" : ""}>
                    <div className={on ? "space-y-5" : ""}>
                      <button type="button" aria-pressed={on} onClick={() => choose(i)} className={`flex w-full flex-col gap-2 text-left ${on ? "" : "min-h-[170px] p-6"}`}>
                        {on && <span className="text-xs font-bold tracking-wider text-[var(--gold-text)] uppercase">{labels.plans.selectedPlan}</span>}
                        <b className={`font-satoshi font-bold ${on ? "text-3xl" : "text-[22px]"}`}>{p.title}</b>
                        <span className={on ? "text-lg text-[rgba(var(--fg-rgb),.9)]" : "text-[rgba(var(--fg-rgb),.85)]"}>{p.body}</span>
                        <span className={`text-sm font-bold text-[var(--gold-text)] ${on ? "hidden" : "mt-auto pt-3"}`}>{labels.plans.tapToExplore}</span>
                      </button>
                      {on && (
                        <div className="flex flex-wrap gap-3">
                          <AppDownloadButton placement="products" className="btn-gold justify-center">{labels.plans.choose}</AppDownloadButton>
                          <a href={labels.calendly} target="_blank" rel="noopener noreferrer" className="glass inline-flex min-h-11 items-center justify-center rounded-full px-6 font-semibold">
                            {labels.book}
                            <span className="sr-only"> ({labels.newTab})</span>
                          </a>
                        </div>
                      )}
                    </div>
                    {on && <PlanAnim index={i} />}
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="sr-only" role="status">{labels.plans.selected}: {plans[sel].title}</p>
        </div>
      </Chapter>
    </div>
  );
}
