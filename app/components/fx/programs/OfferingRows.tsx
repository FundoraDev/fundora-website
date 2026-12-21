"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/motion/gsap";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";
import Magnetic from "@/app/components/system/Magnetic";
import { usePickedProgram, type ProgramId } from "./pick";

export type Offering = { title: string; body: string; items: readonly string[]; cta: string; imageAlt: string };
const IDS: ProgramId[] = ["consultation", "pwa", "business"];
const IMAGES = ["/images/programs-consultation.avif", "/images/programs-pwa.avif", "/images/programs-bc.avif"];

function Row({ o, i, href, newTab, recommended }: { o: Offering; i: number; href: string; newTab: string; recommended: string }) {
  const root = useRef<HTMLElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const picked = usePickedProgram();
  const rec = picked === IDS[i];

  useGSAP(
    () => {
      if (prefersReducedMotion() || !root.current) return;
      gsap.fromTo(root.current.querySelector("[data-par]"), { yPercent: -5 }, { yPercent: 5, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
      gsap.from(root.current, { opacity: 0, y: 36, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: root.current, start: "top 88%", once: true } });
    },
    { scope: root },
  );

  // The bullets tick in one by one as the list comes into view (instantly with reduced motion).
  useEffect(() => {
    const ul = list.current;
    if (!ul) return;
    const checks = [...ul.querySelectorAll<HTMLElement>(".ap-check")];
    const timers: number[] = [];
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const reduce = prefersReducedMotion();
        checks.forEach((c, k) => timers.push(window.setTimeout(() => c.setAttribute("data-on", "true"), reduce ? 0 : 300 + k * 260)));
      },
      { threshold: 0.7 },
    );
    io.observe(ul);
    return () => {
      io.disconnect();
      timers.forEach(clearTimeout);
    };
  }, []);

  return (
    <article ref={root} id={`program-${IDS[i]}`} data-rec={rec} className={`ap-offer glass flex flex-wrap items-center gap-x-9 gap-y-6 rounded-[32px] p-5 sm:p-7 ${i % 2 ? "flex-row-reverse" : ""}`}>
      <div className="ap-offer-img min-w-0 flex-[1_1_340px]">
        <div data-par className="absolute inset-x-0 -top-[7%] h-[114%]">
          <Image src={IMAGES[i]} alt={o.imageAlt} fill sizes="(min-width: 1024px) 540px, 100vw" className="object-cover" />
        </div>
      </div>
      <div className="min-w-0 flex-[1_1_380px]">
        {rec && <span className="ap-badge fx-pop mb-3">{recommended}</span>}
        <h3 className="font-satoshi text-[28px] leading-tight font-extrabold sm:text-[34px]">{o.title}</h3>
        <p className="mt-2.5 text-[17px] leading-relaxed text-[rgba(var(--fg-rgb),.85)]">{o.body}</p>
        <ul ref={list} className="ap-bullets mt-4 flex flex-col gap-2">
          {o.items.map((it) => (
            <li key={it}>
              <span aria-hidden className="ap-check" data-on="false">✓</span>
              <span className="min-w-0">{it}</span>
            </li>
          ))}
        </ul>
        <div className="mt-5">
          <Magnetic>
            <a href={href} target="_blank" rel="noopener noreferrer" className="btn-gold">
              {o.cta}
              <span className="sr-only"> ({newTab})</span>
            </a>
          </Magnetic>
        </div>
      </div>
    </article>
  );
}

/** Consultation / Private Wealth Advisory / Business Consulting as three alternating
 *  rows: parallax photo, bullets that tick in, booking CTA. The chooser marks one. */
export default function OfferingRows({ offerings, href, newTab, recommended }: { offerings: readonly Offering[]; href: string; newTab: string; recommended: string }) {
  return (
    <div className="fx-wrap flex flex-col gap-7">
      {offerings.map((o, i) => (
        <Row key={o.title} o={o} i={i} href={href} newTab={newTab} recommended={recommended} />
      ))}
    </div>
  );
}
