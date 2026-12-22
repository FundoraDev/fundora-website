"use client";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/motion/gsap";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";

/** The gold brush stroke under a headline's key word; draws itself on view. */
export default function GoldUnderline({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  useGSAP(
    () => {
      const path = ref.current?.querySelector("path");
      if (!path || prefersReducedMotion()) return;
      const len = path.getTotalLength();
      gsap.fromTo(
        path,
        { strokeDasharray: len, strokeDashoffset: len },
        { strokeDashoffset: 0, duration: 0.9, ease: "power2.out", scrollTrigger: { trigger: ref.current, start: "top 90%", once: true } },
      );
    },
    { scope: ref },
  );
  return (
    <span ref={ref} className="relative inline-block">
      {children}
      <svg aria-hidden viewBox="0 0 200 12" preserveAspectRatio="none" className="absolute -bottom-1 left-0 h-[0.28em] w-full">
        <path d="M2 8 C 40 2, 90 12, 130 6 S 190 4, 198 7" fill="none" stroke="#E3C25E" strokeWidth="4" strokeLinecap="round" />
      </svg>
    </span>
  );
}
