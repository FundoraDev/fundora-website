"use client";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/motion/gsap";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";

type Props = { text: string; as?: "h1" | "h2" | "h3" | "p" | "span"; className?: string; stagger?: number; delay?: number };

/** Reveals text word by word as it scrolls into view. The full string stays on
 *  the element's aria-label, and the words are visible by default (no-JS safe). */
export default function SplitReveal({ text, as: Tag = "span", className, stagger = 0.045, delay = 0 }: Props) {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion() || !ref.current) return;
      const words = ref.current.querySelectorAll("[data-w]");
      gsap.from(words, {
        yPercent: 110,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        stagger,
        delay,
        scrollTrigger: { trigger: ref.current, start: "top 88%", once: true },
      });
    },
    { scope: ref },
  );
  return (
    <Tag ref={ref as never} className={className} aria-label={text}>
      {text.split(" ").map((w, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden align-bottom">
          <span data-w className="inline-block">
            {w}&nbsp;
          </span>
        </span>
      ))}
    </Tag>
  );
}
