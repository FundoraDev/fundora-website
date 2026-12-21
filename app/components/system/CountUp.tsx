"use client";
import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/motion/gsap";
import { useReducedMotion } from "@/lib/motion/reduced-motion";

/** Naira amount that counts to its value. ₦ symbol, locale number format, tabular figures. */
export function formatNaira(n: number, locale = "en") {
  return (
    "₦" + Math.round(n).toLocaleString(locale === "en-GB" ? "en-GB" : locale, { maximumFractionDigits: 0 })
  );
}

export default function CountUp({ value, locale = "en", className }: { value: number; locale?: string; className?: string }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    const o = { v: from.current };
    const tween = gsap.to(o, {
      v: value,
      duration: 0.7,
      ease: "power2.out",
      onUpdate: () => {
        from.current = o.v;
        setShown(o.v);
      },
    });
    return () => {
      tween.kill();
    };
  }, [value, reduced]);
  const display = reduced ? value : shown;
  return (
    <span className={className} style={{ fontVariantNumeric: "tabular-nums" }}>
      {formatNaira(display, locale)}
    </span>
  );
}
