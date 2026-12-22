"use client";
import HeroPicture from "../system/HeroPicture";
import ThemedImage from "@/app/components/system/ThemedImage";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/motion/gsap";
import { canPin } from "@/lib/motion/pin-guard";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";
import { useFundoraStore, type World } from "@/lib/store/fundora-store";
import CoinMedallion from "../system/CoinMedallion";
import CountUp from "../system/CountUp";
import DemoBadge from "../system/DemoBadge";
import SplitReveal from "../system/SplitReveal";

export type HeroWorld = { title: string; lede: string; note: string };
export type HeroChipData = { label: string; sub: string; image: string };
type Props = {
  lang: string;
  worlds: Record<World, HeroWorld>;
  tagline: string;
  ctaStart: { label: string; href: string };
  ctaBook: { label: string; href: string; external?: boolean; sr?: string };
  chips: HeroChipData[];
  copy: { walletLabel: string; walletBadge: string; walletHint: string; scrollCue: string; hello: string; wordsLabel: string; words: readonly string[] };
};

const HERO_FADE = "linear-gradient(to bottom, #000 0%, #000 60%, transparent 100%)";

/** Chapter 1. Flat by default; when the page really scrolls (canPin) the hero pins for
 *  about 1,000px while the chips fly into the demo wallet card and Build, Grow, Protect,
 *  Transfer light up in turn. Copy follows the world switcher. */
export default function HomeHero({ lang, worlds, tagline, ctaStart, ctaBook, chips, copy }: Props) {
  const world = useFundoraStore((s) => s.world);
  const cash = useFundoraStore((s) => s.cash);
  const w = worlds[world];
  const root = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const raf = useRef(0);

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || prefersReducedMotion() || !root.current) return;
    const { clientX, clientY } = e;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      const el = root.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--px", (((clientX - r.left) / r.width) * 2 - 1).toFixed(3));
      el.style.setProperty("--py", (((clientY - r.top) / r.height) * 2 - 1).toFixed(3));
    });
  };

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        if (!canPin()) return;
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top top+=68", end: "+=1000", pin: true, scrub: 0.6, anticipatePin: 1 } });
        const target = card.current?.getBoundingClientRect();
        el.querySelectorAll<HTMLElement>("[data-chip]").forEach((chip, i) => {
          const r = chip.getBoundingClientRect();
          const dx = target ? target.left + target.width / 2 - (r.left + r.width / 2) : 0;
          const dy = target ? target.top + target.height / 2 - (r.top + r.height / 2) : 0;
          tl.to(chip, { x: dx, y: dy, scale: 0.15, opacity: 0, ease: "power2.in", duration: 0.5 }, 0.05 + i * 0.1);
        });
        el.querySelectorAll<HTMLElement>("[data-word]").forEach((word, i) => {
          tl.fromTo(word, { color: "var(--ink)" }, { color: "var(--gold-text)", duration: 0.12 }, 0.2 + i * 0.18);
        });
        tl.to({}, { duration: 0.2 });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} data-fx-hero onPointerMove={onMove} className="relative isolate overflow-hidden" style={{ ["--px" as string]: 0, ["--py" as string]: 0 }}>
      {/* The photo layer ends exactly at the hero's bottom edge and its last rows are masked to transparent.
          (A GPU layer that extends past an overflow clip paints one raw row of photo beyond a fractional
          edge, which showed as a thin line between the hero and the next section.) */}
      <div aria-hidden className="absolute -inset-x-[30px] -top-[30px] bottom-0 -z-20" style={{ WebkitMaskImage: HERO_FADE, maskImage: HERO_FADE, transform: "translate3d(calc(var(--px)*-14px), calc(var(--py)*-10px), 0)", transition: "transform .4s var(--ease)" }}>
        <HeroPicture mobile="/images/fx-home-hero-mb-gold.avif" desktop="/images/fx-home-hero-dk-gold.avif" className="fx-kenburns object-cover object-[70%_30%]" />
      </div>
      <div aria-hidden className="absolute inset-0 -z-10" style={{ background: "linear-gradient(to bottom, rgba(var(--bg-rgb),0) 58%, rgba(var(--bg-rgb),.85) 86%, var(--bg) 100%), linear-gradient(90deg, rgba(var(--bg-rgb),.94) 0%, rgba(var(--bg-rgb),.72) 45%, rgba(var(--bg-rgb),.2) 80%), var(--image-overlay)" }} />
      <div className="fx-wrap relative flex min-h-[640px] flex-wrap items-center gap-10 py-24 lg:min-h-[800px] lg:py-28">
        <div className="min-w-0 flex-[1_1_520px]">
          <span className="glass fx-pop inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-semibold">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--gold-text)" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M12 3l2.2 5.6L20 11l-5.8 2.4L12 19l-2.2-5.6L4 11l5.8-2.4z" /></svg>
            {tagline}
          </span>
          <h1 key={world} className="font-satoshi fx-pop mt-5 max-w-[640px] text-[38px] leading-[1.06] font-extrabold tracking-[-.035em] text-balance [animation-delay:.15s] sm:text-[52px] lg:text-[66px]">
            {world === "professionals" ? <SplitReveal text={w.title} /> : w.title}
          </h1>
          <p key={`l${world}`} className="fx-pop mt-5 max-w-[540px] text-lg text-pretty text-[rgba(var(--fg-rgb),.9)] [animation-delay:.4s] sm:text-xl">{w.lede}</p>
          <div className="fx-pop mt-7 flex flex-wrap gap-3 [animation-delay:.55s]">
            <a href={ctaStart.href} className="btn-gold min-h-[52px] px-6">{ctaStart.label}</a>
            <a href={ctaBook.href} {...(ctaBook.external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="glass inline-flex min-h-[52px] items-center rounded-full px-6 font-semibold text-[var(--ink)]">
              {ctaBook.label}
              {ctaBook.sr && <span className="sr-only"> ({ctaBook.sr})</span>}
            </a>
          </div>
          <p key={`n${world}`} className="fx-pop mt-6 max-w-[540px] text-[15px] leading-relaxed text-pretty text-[rgba(var(--fg-rgb),.8)] [animation-delay:.7s]">{w.note}</p>
          <p className="fx-pop mt-7 flex items-center gap-2.5 text-[13px] text-[rgba(var(--fg-rgb),.78)] [animation-delay:.9s]">
            <span aria-hidden className="flex h-8 w-5 justify-center rounded-xl border-2 border-[rgba(var(--fg-rgb),.5)] pt-1"><i className="fx-cue block h-1.5 w-[3px] rounded-sm bg-[var(--gold-text)]" style={{ animation: "cue 1.8s ease-in-out infinite" }} /></span>
            {copy.scrollCue}
          </p>
        </div>
        <div className="relative hidden h-[600px] min-w-0 flex-[0_1_460px] lg:block" style={{ transform: "translate3d(calc(var(--px)*18px), calc(var(--py)*14px), 0)", transition: "transform .3s var(--ease)" }}>
          <div className="absolute top-0 right-0 flex items-start justify-end gap-3">
            <p className="glass-float fx-pop mt-1 max-w-[230px] rounded-2xl rounded-br-sm px-3.5 py-2.5 text-sm font-bold [animation-delay:1s]">{copy.hello}</p>
            <span className="fx-coin-sway block [perspective:600px]"><CoinMedallion size={96} /></span>
          </div>
          {chips.map((c, i) => (
            <div key={c.label} data-chip className="absolute" style={i === 0 ? { left: 0, top: 150 } : i === 1 ? { right: 0, top: 222 } : { left: 0, top: 520 }}>
              <div className="glass fx-bob flex items-center gap-2.5 rounded-[20px] py-2.5 pr-3.5 pl-2.5 text-sm" style={{ animationDelay: `${-i * 2}s` }}>
                <ThemedImage src={c.image} alt="" width={38} height={38} className="h-[38px] w-[38px] rounded-xl object-cover" />
                <span>
                  <b className="block">{c.label}</b>
                  <span className="text-xs text-[rgba(var(--fg-rgb),.75)]">{c.sub}</span>
                </span>
              </div>
            </div>
          ))}
          <div ref={card} className="glass-float absolute right-0 left-[8%] rounded-3xl p-5" style={{ top: 296 }}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] text-[var(--float-muted)]">{copy.walletLabel}</span>
              <DemoBadge label={copy.walletBadge} />
            </div>
            <div className="font-satoshi mt-1.5 text-4xl font-extrabold"><CountUp value={cash} locale={lang} /></div>
            <p className="mt-1 text-[13px] text-[var(--float-muted)]">{copy.walletHint}</p>
            <p aria-label={copy.wordsLabel} className="font-satoshi mt-3.5 flex flex-wrap gap-3.5 text-base font-extrabold">
              {copy.words.map((word) => (
                <span key={word} data-word className="text-[var(--gold-text)]">{word}</span>
              ))}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
