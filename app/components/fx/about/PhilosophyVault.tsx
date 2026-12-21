"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/motion/gsap";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";
import SplitReveal from "@/app/components/system/SplitReveal";
import Rise from "../Rise";

type Props = {
  eyebrow: string;
  title: string;
  subtitle: string;
  alt: string;
  beliefs: readonly string[];
  copy: { unlock: string; lock: string; open: string; closed: string; beliefsLabel: string };
};

/** The vault door opens on scroll (rotateY door layer + clip masks) or with the button;
 *  the three beliefs light up one by one; tapping a belief highlights it. */
export default function PhilosophyVault({ eyebrow, title, subtitle, alt, beliefs, copy }: Props) {
  const vault = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(true); // open = the full image: the no-JS look
  const [belief, setBelief] = useState(-1);
  const armed = useRef(false);

  // First observation locks the door (off-screen, before anyone sees it); scrolling it into
  // view, or the button, opens it. With reduced motion it simply stays open.
  useEffect(() => {
    const el = vault.current;
    if (!el || prefersReducedMotion()) return;
    let first = true;
    let t: number | undefined;
    const io = new IntersectionObserver(
      ([e]) => {
        if (first) {
          first = false;
          el.style.setProperty("--lock", "1");
          armed.current = true;
          setOpen(false);
          if (e.isIntersecting) t = window.setTimeout(() => armed.current && (armed.current = false, setOpen(true)), 700);
          return;
        }
        if (e.isIntersecting && armed.current) {
          armed.current = false;
          setOpen(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -35% 0px", threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(t);
    };
  }, []);

  useEffect(() => {
    const el = vault.current;
    if (!el) return;
    const tween = gsap.to(el, { "--lock": open ? 0 : 1, duration: prefersReducedMotion() ? 0 : 1.3, ease: open ? "back.out(1.2)" : "power3.inOut" });
    return () => {
      tween.kill();
    };
  }, [open]);

  const toggle = () => {
    armed.current = false;
    setOpen((o) => !o);
  };
  const pick = (i: number) => {
    armed.current = false;
    setOpen(true);
    setBelief((b) => (b === i ? -1 : i));
  };

  return (
    <div className="fx-wrap">
      <div className="flex flex-wrap items-center gap-x-14 gap-y-10">
        <div className="flex min-w-0 flex-[1_1_380px] flex-col items-center gap-6">
          <div ref={vault} className="ap-vault">
            <div aria-hidden className="ap-vault-glow" />
            <Image src="/images/our-philosophy-vault.avif" alt="" aria-hidden width={574} height={542} sizes="(min-width: 768px) 440px, 90vw" priority={false} className="ap-vault-layer ap-vault-body h-full w-full object-contain" />
            <div aria-hidden className="ap-vault-shut" />
            {/* The door layer is a door-only derivative (the lit interior removed) so stretching it shut cannot drag a band of interior glow across the opening. */}
            <Image src="/images/fx-vault-door.avif" alt={alt} width={574} height={542} sizes="(min-width: 768px) 440px, 90vw" className="ap-vault-layer ap-vault-door h-full w-full object-contain" />
          </div>
          <button type="button" onClick={toggle} aria-pressed={open} className="btn-gold cursor-pointer">
            {open ? copy.lock : copy.unlock}
          </button>
          <p className="sr-only" aria-live="polite">{open ? copy.open : copy.closed}</p>
        </div>
        <div className="min-w-0 flex-[1_1_440px]">
          <Rise as="div">
            <span className="ap-eyebrow">{eyebrow}</span>
          </Rise>
          <h2 className="ap-h2 mt-2.5">
            <SplitReveal text={title} />
          </h2>
          <p className="ap-lead mt-4">{subtitle}</p>
          <ul aria-label={copy.beliefsLabel} className="mt-5 flex flex-col gap-3">
            {beliefs.map((b, i) => (
              <li key={b}>
                <button
                  type="button"
                  aria-pressed={belief === i}
                  onClick={() => pick(i)}
                  className="ap-choice glass flex items-center gap-3.5 px-5 py-[18px] text-[17px] leading-snug font-semibold sm:text-lg"
                >
                  <span className="ap-num" data-on={open} style={{ transitionDelay: open ? `${0.35 + i * 0.3}s` : "0s" }} aria-hidden>
                    {i + 1}
                  </span>
                  <span className="min-w-0 text-balance">{b}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
