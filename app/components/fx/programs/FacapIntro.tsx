"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/motion/gsap";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";
import Magnetic from "@/app/components/system/Magnetic";
import SplitReveal from "@/app/components/system/SplitReveal";
import Rise from "../Rise";
import { usePickedProgram } from "./pick";

type Props = {
  eyebrow: string;
  title: string;
  body: string;
  alt: string;
  idealTitle: string;
  ideal: readonly string[];
  cta: string;
  ctaHref: string;
  newTab: string;
  recommended: string;
  idealLabel: string;
};

/** FACAP: the group photo is revealed with a clip, the description reads in, and the
 *  "FACAP is Ideal if You Want" checklist ticks itself in (each item can be toggled). */
export default function FacapIntro({ eyebrow, title, body, alt, idealTitle, ideal, cta, ctaHref, newTab, recommended, idealLabel }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const [ticked, setTicked] = useState<boolean[]>(() => ideal.map(() => false));
  const picked = usePickedProgram();

  useGSAP(
    () => {
      if (prefersReducedMotion() || !root.current) return;
      const fig = root.current.querySelector("[data-clip]");
      gsap.from(fig, { clipPath: "inset(0 100% 0 0 round 28px)", duration: 1.2, ease: "power3.out", scrollTrigger: { trigger: fig, start: "top 85%", once: true } });
      gsap.fromTo(fig!.querySelector("img"), { scale: 1.18 }, { scale: 1, duration: 1.6, ease: "power3.out", scrollTrigger: { trigger: fig, start: "top 85%", once: true } });
    },
    { scope: root },
  );

  // Tick the list in one by one when it scrolls into view (all at once with reduced motion).
  useEffect(() => {
    const el = root.current?.querySelector("[data-checklist]");
    if (!el) return;
    const timers: number[] = [];
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const reduce = prefersReducedMotion();
        ideal.forEach((_, i) => timers.push(window.setTimeout(() => setTicked((t) => t.map((v, j) => (j === i ? true : v))), reduce ? 0 : 500 + i * 650)));
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      timers.forEach(clearTimeout);
    };
  }, [ideal]);

  const all = ticked.every(Boolean);
  return (
    <div ref={root} className="fx-wrap">
      <div className="flex flex-wrap items-center gap-x-12 gap-y-8">
        <div data-clip className="glass relative min-w-0 flex-[1_1_420px] overflow-hidden rounded-[28px]" style={{ aspectRatio: "959 / 635" }}>
          <Image src="/images/facap.avif" alt={alt} fill sizes="(min-width: 1024px) 560px, 100vw" className="object-cover" />
        </div>
        <div className="min-w-0 flex-[1_1_460px]">
          <Rise>
            <span className="ap-eyebrow">{eyebrow}</span>
            {picked === "facap" && <span className="ap-badge fx-pop ml-3">{recommended}</span>}
          </Rise>
          <h2 className="ap-h2 mt-2.5">
            <SplitReveal text={title} />
          </h2>
          <p className="ap-lead mt-4">{body}</p>
          <h3 className="mt-6 font-satoshi text-xl font-bold">{idealTitle}</h3>
          <ul data-checklist aria-label={idealLabel} className="mt-3 flex flex-col gap-2.5">
            {ideal.map((t, i) => (
              <li key={t}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={ticked[i]}
                  onClick={() => setTicked((v) => v.map((x, j) => (j === i ? !x : x)))}
                  className="glass ap-choice flex items-center gap-3 px-4 py-3.5 text-base"
                  style={{ borderColor: ticked[i] ? "var(--gold-1)" : undefined }}
                >
                  <span aria-hidden className="ap-tick" data-on={ticked[i]}>{ticked[i] ? "✓" : ""}</span>
                  <span className="min-w-0">{t}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-6">
            <Magnetic>
              <a href={ctaHref} target="_blank" rel="noopener noreferrer" className={`btn-gold ${all ? "fx-pulse-once" : ""}`}>
                {cta}
                <span className="sr-only"> ({newTab})</span>
              </a>
            </Magnetic>
          </div>
        </div>
      </div>
    </div>
  );
}
