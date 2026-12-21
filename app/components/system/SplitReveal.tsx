"use client";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/motion/gsap";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";

type Props = { text: string; as?: "h1" | "h2" | "h3" | "p" | "span"; className?: string; stagger?: number; delay?: number };

/** Reveals text word by word as it scrolls into view. The full string stays on
 *  the element's aria-label (headings only). Words are separated by ordinary spaces and the
 *  component adds no spacing of its own, so surrounding text keeps one natural gap. */
export default function SplitReveal({ text, as: Tag = "span", className, stagger = 0.045, delay = 0 }: Props) {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion() || !ref.current) return;
      gsap.from(ref.current.querySelectorAll("[data-w]"), {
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
  const words = text.split(" ");
  // aria-label is only allowed on elements with a role (headings have one); on a plain
  // span/p it is prohibited, so there the words are simply left readable as text.
  const named = /^h[1-6]$/.test(Tag);
  return (
    <Tag ref={ref as never} className={className} {...(named ? { "aria-label": text } : {})}>
      {words.map((w, i) => (
        <span key={i} {...(named ? { "aria-hidden": true } : {})}>
          <span className="inline-block overflow-hidden align-bottom">
            <span data-w className="inline-block">{w}</span>
          </span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </Tag>
  );
}
