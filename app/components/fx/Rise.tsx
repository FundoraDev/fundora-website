"use client";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/motion/gsap";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";

/** Fades and lifts its children in once when scrolled into view. Content is fully
 *  visible without JS and with reduced motion (the start state is set by GSAP only). */
export default function Rise({ children, className, as: Tag = "div", delay = 0, y = 28, ...rest }: { children: React.ReactNode; className?: string; as?: "div" | "ul" | "li" | "article"; delay?: number; y?: number } & React.HTMLAttributes<HTMLElement>) {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion() || !ref.current) return;
      gsap.from(ref.current, { opacity: 0, y, duration: 0.8, delay, ease: "power3.out", scrollTrigger: { trigger: ref.current, start: "top 90%", once: true } });
    },
    { scope: ref },
  );
  return (
    <Tag ref={ref as never} className={className} {...rest}>
      {children}
    </Tag>
  );
}
