"use client";
import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/motion/gsap";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";
import CoinMedallion from "@/app/components/system/CoinMedallion";
import Rise from "../Rise";

type Props = {
  eyebrow: string;
  vision: { before: string; highlight: string; after: string };
  copy: { buildVision: string; startAgain: string; visionProgress: string };
};

const MAX = 5;

/** The vision statement revealed word by word beneath a gold progress line. Tap the
 *  "Million-Dollar" phrase or "Build the vision" to stack decorative coins (no number claim). */
export default function VisionReveal({ eyebrow, vision, copy }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const stack = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(0);
  const prevN = useRef(0);

  const words = [
    ...vision.before.split(" ").map((t) => ({ t, gold: false })),
    ...vision.highlight.split(" ").map((t) => ({ t, gold: true })),
    ...vision.after.split(" ").map((t) => ({ t, gold: false })),
  ];

  useGSAP(
    () => {
      if (prefersReducedMotion() || !root.current) return;
      gsap.from(root.current.querySelectorAll("[data-vw]"), {
        opacity: 0,
        y: 18,
        duration: 0.7,
        ease: "power3.out",
        stagger: 0.07,
        scrollTrigger: { trigger: root.current.querySelector("h2"), start: "top 85%", once: true },
      });
      // The gold line fills as the statement scrolls through the middle of the screen.
      gsap.fromTo(
        root.current.querySelector("[data-vbar]"),
        { "--vp": 0 },
        { "--vp": 1, ease: "none", scrollTrigger: { trigger: root.current.querySelector("h2"), start: "top 80%", end: "bottom 45%", scrub: true } },
      );
    },
    { scope: root },
  );

  // Drop the newest coin onto the stack.
  useGSAP(
    () => {
      const coins = stack.current?.querySelectorAll("[data-coin]");
      if (n > prevN.current && coins && coins.length && !prefersReducedMotion()) {
        gsap.from(coins[coins.length - 1], { y: -150, opacity: 0, duration: 0.7, ease: "bounce.out" });
      }
      prevN.current = n;
    },
    { scope: stack, dependencies: [n] },
  );

  const grow = () => setN((v) => (v >= MAX ? 0 : v + 1));

  return (
    <div ref={root} className="fx-wrap text-center">
      <div className="mx-auto max-w-[1000px]">
        <Rise>
          <span className="ap-eyebrow">{eyebrow}</span>
        </Rise>
        <h2 className="ap-h2 mt-3.5 !text-[clamp(28px,4.6vw,46px)] !leading-[1.15]">
          {words.map((w, i) => {
            const million = /^Million-Dollar/.test(w.t);
            return (
              <span key={i} data-vw className="ap-vision-word" style={w.gold ? { color: "var(--gold-text)" } : undefined}>
                {million ? (
                  <button type="button" onClick={grow} className="cursor-pointer rounded-md underline decoration-[var(--gold-1)] decoration-dotted decoration-[3px] underline-offset-[6px]" style={{ color: "var(--gold-text)" }}>
                    {w.t}
                  </button>
                ) : (
                  w.t
                )}
              </span>
            );
          })}
        </h2>
        <div aria-hidden className="ap-vision-track mx-auto mt-7 max-w-[420px]" title={copy.visionProgress}>
          <div data-vbar className="ap-vision-bar" />
        </div>
        <div ref={stack} aria-hidden className="ap-stack mt-8" style={{ height: n ? 56 + (n - 1) * 30 + 14 : 28 }}>
          <span className="ap-stack-ped" />
          {Array.from({ length: n }, (_, i) => (
            <span key={i} data-coin className="ap-stack-coin" style={{ bottom: 6 + i * 30, zIndex: i + 1 }}>
              <CoinMedallion size={56} />
            </span>
          ))}
        </div>
        <button type="button" onClick={grow} className="btn-gold mt-6 cursor-pointer">
          {n >= MAX ? copy.startAgain : copy.buildVision}
        </button>
      </div>
    </div>
  );
}
