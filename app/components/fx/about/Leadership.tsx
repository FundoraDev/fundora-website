"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { FaInstagram, FaLinkedin } from "react-icons/fa6";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/motion/gsap";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";
import { LEADER_LINKS } from "@/app/components/siteLinks";
import SplitReveal from "@/app/components/system/SplitReveal";
import Rise from "../Rise";

type Props = {
  title: string;
  subtitle: string;
  name: string;
  role: string;
  alt: string;
  bio: readonly string[];
  follow: string;
  followLabel: string; // "Dr. Seyi Abiodun on {network}"
  copy: { readMore: string; readLess: string };
};

/** Leadership: clip-reveal portrait with hover zoom, the founder's bio with Read more,
 *  and the follow links. The full bio is in the HTML (shown without JS). */
export default function Leadership({ title, subtitle, name, role, alt, bio, follow, followLabel, copy }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [first, ...rest] = bio;

  useGSAP(
    () => {
      if (prefersReducedMotion() || !root.current) return;
      const p = root.current.querySelector("[data-portrait]");
      gsap.from(p, { clipPath: "inset(100% 0 0 0)", duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: p, start: "top 85%", once: true } });
      gsap.fromTo(root.current.querySelector("[data-portrait] img"), { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: p, start: "top bottom", end: "bottom top", scrub: true } });
    },
    { scope: root },
  );

  return (
    <div ref={root} className="fx-wrap">
      <div className="glass flex flex-wrap items-center gap-x-12 gap-y-8 rounded-[36px] p-6 sm:p-9">
        <div data-portrait className="ap-portrait min-w-0 flex-[1_1_300px]">
          <Image src="/images/seyi-abiodun-new.avif" alt={alt} width={672} height={554} sizes="(min-width: 1024px) 480px, 100vw" className="h-[116%] w-full -translate-y-[0%] object-cover" style={{ objectPosition: "50% 20%" }} />
        </div>
        <div className="min-w-0 flex-[1_1_440px]">
          <Rise>
            <span className="ap-eyebrow">{title}</span>
          </Rise>
          <p className="mt-3 text-[17px] text-[rgba(var(--fg-rgb),.78)]">{subtitle}</p>
          <h2 className="ap-h2 mt-2">
            <SplitReveal text={name} />
          </h2>
          <p className="mt-1.5 font-semibold">{role}</p>
          <p className="mt-5 text-[17px] leading-[1.65] text-[rgba(var(--fg-rgb),.88)]">{first}</p>
          <div id="ap-bio-more" data-open={open} className="ap-more" aria-hidden={!open}>
            <div>
              {rest.map((p) => (
                <p key={p} className="pt-3 text-[17px] leading-[1.65] text-[rgba(var(--fg-rgb),.88)]">
                  {p}
                </p>
              ))}
            </div>
          </div>
          <noscript>
            <style>{`.ap-more{grid-template-rows:1fr!important;opacity:1!important;visibility:visible!important}`}</style>
          </noscript>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
            <button type="button" aria-expanded={open} aria-controls="ap-bio-more" onClick={() => setOpen((o) => !o)} className="ap-ghost glass">
              {open ? copy.readLess : copy.readMore}
            </button>
            <div className="flex items-center gap-3">
              <span className="font-bold">{follow}</span>
              <ul className="flex items-center gap-2">
                {(
                  [
                    ["Instagram", FaInstagram],
                    ["LinkedIn", FaLinkedin],
                  ] as const
                ).map(([network, Icon]) => (
                  <li key={network}>
                    <a
                      href={LEADER_LINKS[network]}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={followLabel.replace("{network}", network)}
                      className="flex h-11 w-11 items-center justify-center rounded-full bg-[#14110a] text-[#FEEF9C] ring-1 ring-[var(--gold-1)] transition motion-safe:hover:-translate-y-0.5"
                    >
                      <Icon className="h-5 w-5" aria-hidden />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
