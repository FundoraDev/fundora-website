"use client";
import { useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";

/** Pointer tilt with a cursor-following gold glow. Pointer only; static for touch. */
export default function TiltCard({ children, className = "", as: Tag = "div", ...rest }: React.HTMLAttributes<HTMLElement> & { as?: "div" | "button" | "article" }) {
  const ref = useRef<HTMLElement>(null);
  const move = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse" || prefersReducedMotion()) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
    el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 8}deg) rotateY(${(x - 0.5) * 10}deg) translateY(-4px)`;
  };
  const leave = () => ref.current && (ref.current.style.transform = "");
  return (
    <Tag
      ref={ref as never}
      onPointerMove={move}
      onPointerLeave={leave}
      className={`glass relative overflow-hidden rounded-[var(--r)] transition-[transform,border-color] duration-[var(--dur)] [transition-timing-function:var(--ease)] hover:border-[rgba(254,239,156,.45)] ${className}`}
      {...rest}
    >
      <span aria-hidden className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 [div:hover>&]:opacity-100" style={{ background: "radial-gradient(260px circle at var(--mx,50%) var(--my,50%), rgba(254,239,156,.22), transparent 70%)" }} />
      {children}
    </Tag>
  );
}
